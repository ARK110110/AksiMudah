export function calculateAgeWIB(birthDate: string | Date, now: Date = new Date()): number {
  const birth = new Date(birthDate);

  const toWibParts = (d: Date) => {
    const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
    return {
      year: wib.getUTCFullYear(),
      month: wib.getUTCMonth() + 1,
      day: wib.getUTCDate(),
    };
  };

  const b = toWibParts(birth);
  const n = toWibParts(now);

  let age = n.year - b.year;
  if (n.month < b.month || (n.month === b.month && n.day < b.day)) {
    age -= 1;
  }
  return age;
}

export const calculateAge = calculateAgeWIB;

export function evaluateCampaignLimits(age: number, targetAmount: number): {
  needsMentoring: boolean;
  requiresAdminOverride: boolean;
  initialStatus: "pending_approval";
} {
  const cap = age < 18 ? 2_000_000 : 50_000_000;
  const exceedsCap = targetAmount > cap;

  return {
    needsMentoring: exceedsCap,
    requiresAdminOverride: exceedsCap,
    initialStatus: "pending_approval",
  };
}