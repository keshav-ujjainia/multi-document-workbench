
import type { Request, Response } from "express";

import { processDocument } from "../services/documentService.js";
import db from "../database/database.js";

export async function uploadDocuments(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const files = req.files as Express.Multer.File[] | undefined;

    if (!files || files.length === 0) {
      res.status(400).json({
        success: false,
        message: "Please upload at least one document",
      });
      return;
    }

    // Step 1: Process uploaded documents
    const documents = await Promise.all(
      files.map((file) => processDocument(file))
    );

    // Step 2: Prepare database insertion
    const insertDocument = db.prepare(`
      INSERT INTO documents (
        id,
        original_name,
        mime_type,
        size,
        extracted_text,
        status,
        error
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    // Step 3: Save all documents in one transaction
    const saveDocuments = db.transaction(() => {
      for (const document of documents) {
        insertDocument.run(
          document.id,
          document.originalName,
          document.mimeType,
          document.size,
          document.extractedText,
          document.status,
          document.error ?? null
        );
      }
    });

    saveDocuments();

    // Step 4: Return processed documents
    res.status(200).json({
      success: true,
      message: "Documents processed and saved successfully",
      documents,
    });

  } catch (error) {
    console.error("Document upload error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to process and save uploaded documents",
    });
  }
}
