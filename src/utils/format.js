export function formatRupiah(value) {
  const num = Number(value || 0);
  return `Rp ${num.toLocaleString("id-ID")}`;
}

export function formatRupiahCompact(value) {
  const num = Number(value || 0);
  if (num >= 1_000_000_000) {
    return `Rp ${(num / 1_000_000_000).toFixed(1).replace(".", ",")}M`;
  }
  if (num >= 1_000_000) {
    return `Rp ${(num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1).replace(".", ",")}jt`;
  }
  if (num >= 1_000) {
    return `Rp ${Math.round(num / 1_000)}rb`;
  }
  return formatRupiah(num);
}

export function calcProgressPercent(collected, target) {
  const t = Number(target || 0);
  const c = Number(collected || 0);
  if (t <= 0) return 0;
  return Math.min(100, Math.round((c / t) * 100));
}

export function formatDateID(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeWIB(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
}

export function computeAutoInterviewWIB(baseDate = new Date()) {
  const target = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000);
  const yyyy = target.getUTCFullYear();
  const mm = String(target.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(target.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T10:00:00+07:00`;
}

export function computeAgeFromBirthDate(birthDateStr, referenceDate = new Date()) {
  if (!birthDateStr) return { age: null, age_tier: null };
  const dob = new Date(birthDateStr);
  if (Number.isNaN(dob.getTime())) return { age: null, age_tier: null };
  let age = referenceDate.getFullYear() - dob.getFullYear();
  const m = referenceDate.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && referenceDate.getDate() < dob.getDate())) {
    age -= 1;
  }
  return {
    age,
    age_tier: age < 17 ? "<17" : "17+",
  };
}
