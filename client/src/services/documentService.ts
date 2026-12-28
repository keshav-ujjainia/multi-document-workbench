import type { UploadResponse } from "../types/document";

const API_BASE_URL = "http://localhost:5000/api";

export async function uploadDocuments(
  files: File[]
): Promise<UploadResponse> {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("documents", file);
  });

  const response = await fetch(
    `${API_BASE_URL}/documents/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Document upload failed");
  }

  return response.json() as Promise<UploadResponse>;
}
