import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";

export function verifyMidtransSignature(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { order_id, status_code, gross_amount, signature_key } = req.body ?? {};
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() ?? "";

  const expectedSignature = crypto
    .createHash("sha512")
    .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
    .digest("hex");

  console.log("MIDTRANS_SIG_DEBUG", {
    order_id,
    status_code,
    gross_amount,
    serverKeyLength: serverKey.length,
    receivedPrefix:
      typeof signature_key === "string" ? signature_key.slice(0, 12) : null,
    expectedPrefix: expectedSignature.slice(0, 12),
    match:
      typeof signature_key === "string" &&
      expectedSignature.toLowerCase() === signature_key.toLowerCase(),
  });

  if (
    !order_id ||
    !status_code ||
    !gross_amount ||
    !signature_key ||
    !serverKey
  ) {
    return res.status(403).json({
      success: false,
      code: "FORBIDDEN",
      message: "Signature Midtrans tidak valid",
    });
  }

  const receivedBuf = Buffer.from(String(signature_key).toLowerCase(), "utf8");
  const expectedBuf = Buffer.from(expectedSignature.toLowerCase(), "utf8");

  if (
    receivedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(receivedBuf, expectedBuf)
  ) {
    return res.status(403).json({
      success: false,
      code: "FORBIDDEN",
      message: "Signature Midtrans tidak valid",
    });
  }

  return next();
}
