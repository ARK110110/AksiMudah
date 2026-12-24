import crypto from "crypto";
import { NextResponse } from "next/server";

function verifyMidtransSignature(payload, serverKey) {
  const orderId = String(payload?.order_id || "");
  const statusCode = String(payload?.status_code || "");
  const grossAmount = String(payload?.gross_amount || "");
  const signatureKey = String(payload?.signature_key || "").trim().toLowerCase();

  if (!orderId || !statusCode || !grossAmount || !signatureKey || !serverKey) {
    return false;
  }

  const expected = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex")
    .toLowerCase();

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signatureKey, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req) {
  const payload = await req.json().catch(() => ({}));
  const orderId = String(payload?.order_id || "");

  if (!orderId || orderId.startsWith("payment_notif_test_")) {
    return NextResponse.json({ success: true, message: "ok" }, { status: 200 });
  }

  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (serverKey && !verifyMidtransSignature(payload, serverKey)) {
    return NextResponse.json(
      { success: false, code: "INVALID_SIGNATURE", message: "Signature Midtrans tidak valid" },
      { status: 403 }
    );
  }

  const backendBase =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

  try {
    const forwardRes = await fetch(`${backendBase}/api/payments/midtrans/notification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await forwardRes.json().catch(() => ({ success: forwardRes.ok }));
    return NextResponse.json(data, { status: forwardRes.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal meneruskan notifikasi ke backend" },
      { status: 502 }
    );
  }
}
