import { createHash, timingSafeEqual } from "node:crypto";

export function verifyMidtransSignaturePayload(
  body: any,
  serverKey: string
): boolean {
  const { order_id, status_code, gross_amount, signature_key } = body ?? {};
  if (
    typeof order_id !== "string" ||
    typeof status_code !== "string" ||
    typeof gross_amount !== "string" ||
    typeof signature_key !== "string" ||
    !serverKey
  ) {
    return false;
  }

  const expected = createHash("sha512")
    .update(order_id + status_code + gross_amount + serverKey)
    .digest("hex")
    .toLowerCase();

  const received = signature_key.trim().toLowerCase();
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isMidtransPaid(
  transactionStatus?: string | null,
  fraudStatus?: string | null
): boolean {
  if (transactionStatus === "settlement") return true;
  if (transactionStatus === "capture") {
    return !fraudStatus || fraudStatus === "accept";
  }
  return false;
}

export function mapMidtransToContributionStatus(
  transactionStatus: string,
  fraudStatus?: string
): { contributionStatus: "pledged" | "verified"; isFinalSuccess: boolean } {
  const paid = isMidtransPaid(transactionStatus, fraudStatus);
  return {
    contributionStatus: paid ? "verified" : "pledged",
    isFinalSuccess: paid,
  };
}
