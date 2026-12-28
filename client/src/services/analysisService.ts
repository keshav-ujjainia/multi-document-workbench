const API_BASE_URL = "http://localhost:5000/api/analysis";

export interface AnalysisFinding {
  id: string;
  title: string;
  description: string;
  category: "fact" | "comparison" | "missing_information";
  sourceDocumentIds: string[];
  evidence: string[];
  sources?: {
    documentId: string;
    originalName: string;
    quote: string;
  }[];
}

export interface AnalysisResponse {
  success: boolean;
  instruction: string;
  summary: string;
  findings: AnalysisFinding[];
  engine: "mock" | "groq";
  analysisId?: string;
}

export interface AnalysisHistoryItem {
  id: string;
  instruction: string;
  summary: string;
  engine: "mock" | "groq";
  created_at: string;
  finding_count: number;
  document_count: number;
}

export interface AnalysisDetailResponse {
  success: boolean;
  analysis: {
    id: string;
    instruction: string;
    summary: string;
    engine: "mock" | "groq";
    created_at: string;
  };
  findings: AnalysisFinding[];
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data as T;
}

export async function analyzeDocuments(
  documentIds: string[],
  instruction: string
): Promise<AnalysisResponse> {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      documentIds,
      instruction,
    }),
  });

  return handleResponse<AnalysisResponse>(response);
}

export async function fetchAnalysisHistory(): Promise<AnalysisHistoryItem[]> {
  const response = await fetch(API_BASE_URL);
  const data = await handleResponse<{
    success: boolean;
    analyses: AnalysisHistoryItem[];
  }>(response);

  return data.analyses;
}

export async function fetchAnalysisById(
  id: string
): Promise<AnalysisDetailResponse> {
  const response = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(id)}`
  );

  return handleResponse<AnalysisDetailResponse>(response);
}