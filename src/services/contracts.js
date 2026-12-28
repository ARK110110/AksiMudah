export const USER_ROLES = Object.freeze({
  GUEST: "guest",
  USER: "user",
  TEAM_LEADER: "team_leader",
  ADMIN: "admin",
});

export const CAMPAIGN_STATUS = Object.freeze({
  PENDING_APPROVAL: "pending_approval",
  ACTIVE: "active",
  NEEDS_REVISION: "needs_revision",
  REJECTED: "rejected",
  COMPLETED: "completed",
  INACTIVE: "inactive",
});

export const CAMPAIGN_STATUS_LABELS = Object.freeze({
  pending_approval: "Menunggu Review",
  active: "Aktif",
  needs_revision: "Perlu Revisi",
  rejected: "Ditolak",
  completed: "Selesai",
  inactive: "Nonaktif",
});

export const MEMBERSHIP_STATUS = Object.freeze({
  REQUESTED: "requested",
  APPROVED: "approved",
  REJECTED: "rejected",
});

export const CONTRIBUTION_TYPES = Object.freeze({
  MONEY: "money",
  GOODS: "goods",
  SKILL: "skill",
  LABOR: "labor",
});

export const CONTRIBUTION_TYPE_LABELS = Object.freeze({
  money: "Donasi Uang",
  goods: "Barang",
  skill: "Keahlian",
  labor: "Tenaga",
});

export const GOODS_CATEGORY_LABELS = Object.freeze({
  makanan_minuman: "Makanan & minuman",
  pakaian: "Pakaian",
  buku_alat_tulis: "Buku & alat tulis",
  kesehatan: "Kesehatan",
  perlengkapan_rumah: "Perlengkapan rumah",
  lainnya: "Lainnya",
});

// Nilai kosong berarti semua kategori diterima (termasuk kampanye lama).
export function getAllowedGoods(value) {
  return value ? value.split(",") : Object.keys(GOODS_CATEGORY_LABELS);
}

export const GUARANTOR_RELATIONS = Object.freeze([
  { value: "orang_tua", label: "Orang Tua / Wali" },
  { value: "guru_pembimbing", label: "Guru Pembimbing" },
  { value: "wali_kelas", label: "Wali Kelas" },
  { value: "rekan_tim", label: "Rekan Tim" },
  { value: "kontak_darurat", label: "Kontak Darurat" },
]);

export const GUARANTOR_RELATION_LABELS = Object.freeze({
  orang_tua: "Orang Tua / Wali",
  guru_pembimbing: "Guru Pembimbing",
  wali_kelas: "Wali Kelas",
  rekan_tim: "Rekan Tim",
  kontak_darurat: "Kontak Darurat",
});

export const QUALIFICATION_STATUS = Object.freeze({
  PENDING: "pending",
  INTERVIEW: "interview",
  APPROVED: "approved",
  REJECTED: "rejected",
});

export const QUALIFICATION_STATUS_LABELS = Object.freeze({
  pending: "Menunggu Review",
  interview: "Jadwal Wawancara",
  approved: "Disetujui",
  rejected: "Ditolak",
});

export const REVIEW_DECISIONS = Object.freeze({
  APPROVED: "approved",
  NEEDS_REVISION: "needs_revision",
  REJECTED: "rejected",
  PENDING: "pending",
});
