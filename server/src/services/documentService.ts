
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { ProcessedDocument } from "../types/document.js";

interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export async function processDocument(
  file: UploadedFile
): Promise<ProcessedDocument> {
  const documentId = crypto.randomUUID();

  try {
    let extractedText = "";

    if (file.mimetype === "application/pdf") {
      const result = await pdfParse(file.buffer);
      extractedText = result.text;
    } else if (file.mimetype === "text/plain") {
      extractedText = file.buffer.toString("utf-8");
    } else {
      throw new Error("Unsupported document format");
    }

    if (!extractedText.trim()) {
      throw new Error("Document contains no readable text");
    }

    return {
      id: documentId,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      extractedText,
      status: "success",
    };
  } catch (error) {
    return {
      id: documentId,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      extractedText: "",
      status: "failed",
      error:
        error instanceof Error
          ? error.message
          : "Document processing failed",
    };
  }
}
