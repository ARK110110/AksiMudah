import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import { fail } from "../utils/fail.ts";

export function verifyMidtransSignature(req: Request, _res: Response, next: NextFunction) {
  const { order_id, status_code, gross_amount, signature_key } = req.body ?? {};
  const serverKey = process.env.MIDTRANS_SERVER_KEY || "";

  if (!order_id || !status_code || !gross_amount || !signature_key) {
    return next(fail.badRequest("Payload notifikasi Midtrans tidak lengkap"));
  }

  const expectedSignature = crypto
    .createHash("sha512")
    .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
    .digest("hex");

  const actualBuf = Buffer.from(String(signature_key));
  const expectedBuf = Buffer.from(expectedSignature);

  if (
    actualBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(actualBuf, expectedBuf)
  ) {
    return next(fail.forbidden("Signature Midtrans tidak valid"));
  }

  next();
}
