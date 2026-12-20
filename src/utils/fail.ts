export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, code = "APP_ERROR", details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const fail = {
  badRequest: (message: string, details?: unknown) => new AppError(400, message, "BAD_REQUEST", details),
  unauthorized: (message = "Autentikasi diperlukan") => new AppError(401, message, "UNAUTHORIZED"),
  forbidden: (message = "Akses ditolak") => new AppError(403, message, "FORBIDDEN"),
  notFound: (message = "Data tidak ditemukan") => new AppError(404, message, "NOT_FOUND"),
  conflict: (message: string) => new AppError(409, message, "CONFLICT"),
};
