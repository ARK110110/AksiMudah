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
});

export const CAMPAIGN_STATUS_LABELS = Object.freeze({
  pending_approval: "Menunggu Review",
  active: "Aktif",
  needs_revision: "Perlu Revisi",
  rejected: "Ditolak",
  completed: "Selesai",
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
