export type CreateReportRequest = Record<string, never>;
export type UpdateReportRequest = Record<string, never>;
export type ReportResponse = string;

export interface SessionResponse {
  id: string;
  userAgent?: string | null;
  creada: string;
  ultimoUso: string;
  actual: boolean;
}
