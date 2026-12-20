export function calculateAge(birthDateInput: string | Date, now = new Date()): number {
  const birth = new Date(birthDateInput);
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - birth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < birth.getUTCDate())) {
    age--;
  }
  return age;
}

export function evaluateCampaignLimits(age: number, targetAmount: number): {
  needsMentoring: boolean;
  initialStatus: "pending_approval";
} {
  const exceedsUnder17 = age < 17 && targetAmount > 2_000_000;
  const exceedsAdult = age >= 17 && targetAmount > 50_000_000;
  const needsMentoring = exceedsUnder17 || exceedsAdult;

  return {
    needsMentoring,
    initialStatus: "pending_approval",
  };
}
