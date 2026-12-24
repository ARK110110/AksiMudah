import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/fail.ts";
import { MidtransError } from "../config/midtrans.ts";

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: "Endpoint tidak ditemukan",
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
      ...(err.code === "BAD_REQUEST" && err.details !== undefined
        ? { fieldErrors: err.details }
        : {}),
    });
  }

  const e = err as {
    name?: string;
    code?: string;
    type?: string;
    errno?: number;
  };

  if (e?.name === "MulterError" || e?.code?.startsWith?.("LIMIT_")) {
    if (e.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        code: "FILE_TOO_LARGE",
        message: "Ukuran file maksimal 5MB",
      });
    }
    return res.status(400).json({
      success: false,
      code: "BAD_REQUEST",
      message:
        e.code === "LIMIT_UNEXPECTED_FILE"
          ? "Field file harus bernama 'image'"
          : "Upload file tidak valid",
    });
  }

  if (e?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      code: "BAD_REQUEST",
      message: "Format JSON tidak valid",
    });
  }
  if (e?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      code: "PAYLOAD_TOO_LARGE",
      message: "Ukuran request terlalu besar (maks. 2MB)",
    });
  }

  if (err instanceof MidtransError) {
    console.error("[MIDTRANS]", err.message);
    return res.status(err.status >= 500 ? 502 : err.status).json({
      success: false,
      code: "PAYMENT_GATEWAY_ERROR",
      message: "Layanan pembayaran sedang bermasalah, coba lagi nanti",
    });
  }

  if (e?.errno === 1062) {
    return res.status(409).json({
      success: false,
      code: "CONFLICT",
      message: "Data sudah ada",
    });
  }

  console.error("[ERROR]", err);
  res.status(500).json({
    success: false,
    code: "INTERNAL_SERVER_ERROR",
    message: "Terjadi kesalahan pada server",
  });
}
