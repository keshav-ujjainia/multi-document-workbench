
import type { Request, Response } from "express";
import db from "../database/database.js";

// GET /api/analysis
// Retrieve all saved analyses
export function getAnalysisHistory(
  _req: Request,
  res: Response
): void {
  try {
    const analyses = db.prepare(`
      SELECT
        a.id,
        a.instruction,
        a.summary,
        a.engine,
        a.created_at,
        COUNT(DISTINCT f.id) AS finding_count,
        COUNT(DISTINCT ad.document_id) AS document_count
      FROM analyses a
      LEFT JOIN findings f
        ON f.analysis_id = a.id
      LEFT JOIN analysis_documents ad
        ON ad.analysis_id = a.id
      GROUP BY a.id
      ORDER BY a.created_at DESC
    `).all();

    res.status(200).json({
      success: true,
      analyses,
    });
  } catch (error) {
    console.error("Analysis history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis history",
    });
  }
}

// GET /api/analysis/:id
// Retrieve one analysis with findings and evidence
export function getAnalysisById(
  req: Request,
  res: Response
): void {
  try {
    const { id } = req.params;

    const analysis = db.prepare(`
      SELECT *
      FROM analyses
      WHERE id = ?
    `).get(id);

    if (!analysis) {
      res.status(404).json({
        success: false,
        message: "Analysis not found",
      });
      return;
    }

    const findings = db.prepare(`
      SELECT
        f.id,
        f.title,
        f.description,
        f.category
      FROM findings f
      WHERE f.analysis_id = ?
    `).all(id) as Array<{
      id: string;
      title: string;
      description: string;
      category: string;
    }>;

    const getEvidence = db.prepare(`
      SELECT
        e.quote,
        e.document_id AS documentId,
        d.original_name AS originalName
      FROM evidence e
      JOIN documents d
        ON d.id = e.document_id
      WHERE e.finding_id = ?
    `);

    const detailedFindings = findings.map((finding) => {
      const evidence = getEvidence.all(finding.id) as Array<{
        quote: string;
        documentId: string;
        originalName: string;
      }>;

      return {
        ...finding,
        sourceDocumentIds: [
          ...new Set(evidence.map((item) => item.documentId)),
        ],
        evidence: evidence.map((item) => item.quote),
        sources: evidence.map((item) => ({
          documentId: item.documentId,
          originalName: item.originalName,
          quote: item.quote,
        })),
      };
    });

    res.status(200).json({
      success: true,
      analysis,
      findings: detailedFindings,
    });
  } catch (error) {
    console.error("Analysis retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis",
    });
  }
}
