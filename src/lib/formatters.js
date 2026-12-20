export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function calcVerifiedPercent(collected, target) {
  const col = Number(collected || 0);
  const tgt = Number(target || 0);
  if (tgt <= 0) return 0;
  return Math.min(100, Math.round((col / tgt) * 100));
}

export function getProgressWidthClass(percent) {
  if (percent >= 90) return "w-full";
  if (percent >= 80) return "w-5/6";
  if (percent >= 70) return "w-3/4";
  if (percent >= 55) return "w-3/5";
  if (percent >= 45) return "w-1/2";
  if (percent >= 30) return "w-1/3";
  if (percent >= 20) return "w-1/5";
  return "w-1/12";
}
