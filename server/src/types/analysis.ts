import type { ProcessedDocument } from "./document.js";

export interface AnalysisFinding {
  id: string;
  title: string;
  description: string;
  category: "fact" | "comparison" | "missing_information";
  sourceDocumentIds: string[];
  evidence: string[];
}

export interface AnalysisResponse {
  success: boolean;
  instruction: string;
  summary: string;
  findings: AnalysisFinding[];
  engine: "mock" | "groq";
}