export interface FtpUploadResult {
  filename: string;
  extension: string;
  originalName: string;
  path: string;
  mimeType: string;
  size: number;
}