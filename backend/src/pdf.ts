import type { Buffer } from "buffer";
import pdfParse from "pdf-parse";

export async function extractTextFromPdf(fileBuffer: Buffer): Promise<string> {
  const parsed = await pdfParse(fileBuffer);
  return parsed.text.replace(/\s+/g, " ").trim();
}
