
import { describe, it, expect } from "vitest";
import { analyzeDocuments } from "../services/analysisService.js";
import type { ProcessedDocument } from "../types/document.js";

describe("Document Analysis Service", () => {
  const documents: ProcessedDocument[] = [
    {
      id: "doc-1",
      originalName: "company-a.txt",
      mimeType: "text/plain",
      size: 100,
      status: "success",
      extractedText: `
        Company: ABC Technologies
        Revenue: 50 lakh
        Address: New Delhi
        Licence Number: LIC-101
      `,
    },
    {
      id: "doc-2",
      originalName: "company-b.txt",
      mimeType: "text/plain",
      size: 100,
      status: "success",
      extractedText: `
        Company: XYZ Technologies
        Revenue: 75 lakh
        Address: Noida
        Licence Number: LIC-101
      `,
    },
  ];

  it("should detect revenue discrepancies", () => {
    const result = analyzeDocuments(
      documents,
      "Compare revenue across documents"
    );

    const revenueFinding = result.findings.find(
      (finding) =>
        finding.title.toLowerCase().includes("revenue")
    );

    expect(revenueFinding).toBeDefined();
    expect(revenueFinding?.category).toBe("comparison");
    expect(revenueFinding?.sourceDocumentIds).toContain("doc-1");
    expect(revenueFinding?.sourceDocumentIds).toContain("doc-2");
  });

  it("should detect address discrepancies", () => {
    const result = analyzeDocuments(
      documents,
      "Compare registered addresses"
    );

    const addressFinding = result.findings.find(
      (finding) =>
        finding.title.toLowerCase().includes("address")
    );

    expect(addressFinding).toBeDefined();
    expect(addressFinding?.category).toBe("comparison");
  });

  it("should not report a licence discrepancy when values match", () => {
    const result = analyzeDocuments(
      documents,
      "Compare licence numbers"
    );

    const licenceFinding = result.findings.find(
      (finding) =>
        finding.title.toLowerCase().includes("licence")
    );

    expect(licenceFinding).toBeUndefined();
  });
});
