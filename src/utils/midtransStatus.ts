export function mapMidtransToContributionStatus(
  transactionStatus: string,
  fraudStatus?: string
): { contributionStatus: "pledged" | "verified"; isFinalSuccess: boolean } {
  if (transactionStatus === "settlement") {
    return { contributionStatus: "verified", isFinalSuccess: true };
  }
  if (transactionStatus === "capture") {
    const ok = !fraudStatus || fraudStatus === "accept";
    return { contributionStatus: ok ? "verified" : "pledged", isFinalSuccess: ok };
  }
  return { contributionStatus: "pledged", isFinalSuccess: false };
}
