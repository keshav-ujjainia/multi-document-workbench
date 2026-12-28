
import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";

import { analyzeWithLLM } from "../services/llmService.js";
import type { ProcessedDocument } from "../types/document.js";
import db from "../database/database.js";

const analysisSchema = z.object({
  instruction: z.string().trim().min(5).max(2000),

  documentIds: z
    .array(z.string().min(1))
    .min(1)
    .max(5)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Duplicate document IDs are not allowed",
    }),
});

export async function analyzeDocumentsController(
  req: Request,
  res: Response
): Promise<void> {
  // Step 1: Validate request
  const validation = analysisSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid analysis request",
      errors: validation.error.issues,
    });
    return;
  }

  try {
    const { instruction, documentIds } = validation.data;

    // Step 2: Retrieve original documents from SQLite
    const placeholders = documentIds.map(() => "?").join(",");

    const documents = db
      .prepare(`
        SELECT
          id,
          original_name AS originalName,
          mime_type AS mimeType,
          size,
          extracted_text AS extractedText,
          status,
          error
        FROM documents
        WHERE id IN (${placeholders})
      `)
      .all(...documentIds) as ProcessedDocument[];

    // Step 3: Ensure every requested document exists
    if (documents.length !== documentIds.length) {
      res.status(404).json({
        success: false,
        message: "One or more documents could not be found",
      });
      return;
    }

    // Step 4: Run AI analysis using database documents
    const result = await analyzeWithLLM(documents, instruction);

    // Step 5: Generate analysis ID
    const analysisId = randomUUID();

    // Step 6: Prepare SQL statements
    const insertAnalysis = db.prepare(`
      INSERT INTO analyses (
        id,
        instruction,
        summary,
        engine
      )
      VALUES (?, ?, ?, ?)
    `);

    const insertAnalysisDocument = db.prepare(`
      INSERT INTO analysis_documents (
        analysis_id,
        document_id
      )
      VALUES (?, ?)
    `);

    const insertFinding = db.prepare(`
      INSERT INTO findings (
        id,
        analysis_id,
        title,
        description,
        category
      )
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertEvidence = db.prepare(`
      INSERT INTO evidence (
        id,
        finding_id,
        document_id,
        quote
      )
      VALUES (?, ?, ?, ?)
    `);

    // Step 7: Save analysis and evidence in one transaction
    const saveAnalysis = db.transaction(() => {
      insertAnalysis.run(
        analysisId,
        instruction,
        result.summary,
        result.engine
      );

      for (const document of documents) {
        insertAnalysisDocument.run(analysisId, document.id);
      }

      for (const finding of result.findings) {
        const findingId = randomUUID();

        insertFinding.run(
          findingId,
          analysisId,
          finding.title,
          finding.description,
          finding.category
        );

       for (const quote of finding.evidence) {
        const sourceDocuments = documents.filter(
            (document) =>
            finding.sourceDocumentIds.includes(document.id) &&
            document.status === "success" &&
            document.extractedText.includes(quote)
        );

        if (sourceDocuments.length === 0) {
            throw new Error(
            "Could not associate evidence with its source document"
            );
        }

        for (const sourceDocument of sourceDocuments) {
            insertEvidence.run(
            randomUUID(),
            findingId,
            sourceDocument.id,
            quote
            );
        }
        }
      }
    });

    saveAnalysis();

    // Step 8: Return result
    res.status(200).json({
      ...result,
      analysisId,
      message: "Analysis completed and saved successfully",
    });
  } catch (error) {
    console.error("Analysis error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Analysis failed",
    });
  }
}
