
export interface ProcessedDocument {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  extractedText: string;
  status: "success" | "failed";
  error?: string;
}

export interface UploadResponse {
  success: boolean;
  documents: ProcessedDocument[];
  message: string;
}
