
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

export async function analyzeDocuments(
  documentIds: string[],
  instruction: string
): Promise<AnalysisResponse> {
  const response = await fetch("http://localhost:5000/api/analysis", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      documentIds,
      instruction,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Analysis failed");
  }

  return response.json() as Promise<AnalysisResponse>;
}
