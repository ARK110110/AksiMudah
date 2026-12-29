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