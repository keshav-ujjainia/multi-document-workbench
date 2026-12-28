
import type { ProcessedDocument } from "../types/document.js";
import type {
  AnalysisFinding,
  AnalysisResponse,
} from "../types/analysis.js";

type FieldName = "revenue" | "address" | "licence";

interface ExtractedField {
  value: string;
  evidence: string;
}

const fieldPatterns: Record<FieldName, RegExp> = {
  revenue: /^\s*(?:annual\s+)?(?:revenue|turnover)\s*[:\-]\s*(.+)$/i,

  address: /^\s*(?:(?:registered|company)\s+)?address\s*[:\-]\s*(.+)$/i,

  licence: /^\s*(?:(?:license|licence)\s*(?:number|no\.?)|registration\s*(?:number|no\.?))\s*[:\-]\s*(.+)$/i,
};

function normalizeValue(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.,]$/, "")
    .trim();
}

function extractFields(
  document: ProcessedDocument
): Map<FieldName, ExtractedField> {
  const fields = new Map<FieldName, ExtractedField>();

  const lines = document.extractedText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    for (const fieldName of Object.keys(
      fieldPatterns
    ) as FieldName[]) {
      const match = line.match(fieldPatterns[fieldName]);

      if (match && !fields.has(fieldName)) {
        fields.set(fieldName, {
          value: match[1].trim(),
          evidence: line,
        });
      }
    }
  }

  return fields;
}

export function analyzeDocuments(
  documents: ProcessedDocument[],
  instruction: string
): AnalysisResponse {
  const findings: AnalysisFinding[] = [];

  const successfulDocuments = documents.filter(
    (document) =>
      document.status === "success" &&
      document.extractedText.trim().length > 0
  );

  const extractedDocuments = successfulDocuments.map(
    (document) => ({
      document,
      fields: extractFields(document),
    })
  );

  const fieldNames: FieldName[] = [
    "revenue",
    "address",
    "licence",
  ];

  for (const fieldName of fieldNames) {
    const availableValues = extractedDocuments
      .map(({ document, fields }) => ({
        document,
        field: fields.get(fieldName),
      }))
      .filter(
        (
          item
        ): item is {
          document: ProcessedDocument;
          field: ExtractedField;
        } => item.field !== undefined
      );

    if (availableValues.length === 0) {
      continue;
    }

    const distinctValues = new Set(
      availableValues.map((item) =>
        normalizeValue(item.field.value)
      )
    );

    const fieldLabel =
      fieldName === "licence"
        ? "Licence details"
        : fieldName.charAt(0).toUpperCase() +
          fieldName.slice(1);

    // Compare values across documents.
    if (
      extractedDocuments.length > 1 &&
      distinctValues.size > 1
    ) {
      findings.push({
        id: crypto.randomUUID(),
        title: `${fieldLabel} discrepancy detected`,
        description: availableValues
          .map(
            ({ document, field }) =>
              `${document.originalName}: ${field.value}`
          )
          .join(" | "),
        category: "comparison",
        sourceDocumentIds: availableValues.map(
          ({ document }) => document.id
        ),
        evidence: availableValues.map(
          ({ document, field }) =>
            `${document.originalName}: ${field.evidence}`
        ),
      });
    }

    // Identify fields missing from some documents.
    const missingDocuments = extractedDocuments.filter(
      ({ fields }) => !fields.has(fieldName)
    );

    if (missingDocuments.length > 0) {
      findings.push({
        id: crypto.randomUUID(),
        title: `${fieldLabel} missing from documents`,
        description: `No ${fieldName} information was found in: ${missingDocuments
          .map(({ document }) => document.originalName)
          .join(", ")}.`,
        category: "missing_information",
        sourceDocumentIds: [
          ...availableValues.map(({ document }) => document.id),
          ...missingDocuments.map(({ document }) => document.id),
        ],
        evidence: availableValues.map(
          ({ document, field }) =>
            `${document.originalName}: ${field.evidence}`
        ),
      });
    }
  }

  const summary =
    `Compared ${extractedDocuments.length} successfully processed documents. ` +
    `Generated ${findings.length} comparison and missing-information findings. ` +
    `This is a rule-based analysis engine, not an LLM.`;

  return {
    success: true,
    instruction,
    summary,
    findings,
    engine: "mock",
  };
}
