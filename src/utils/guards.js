export const MIN_USER_AGE = 13;
export const CAMPAIGN_CAP_UNDER_18 = 2_000_000;
export const CAMPAIGN_CAP_18_PLUS = 50_000_000;

export function getCampaignTargetCap(age) {
  const numericAge = Number(age);
  if (Number.isNaN(numericAge)) return CAMPAIGN_CAP_UNDER_18;
  return numericAge < 18 ? CAMPAIGN_CAP_UNDER_18 : CAMPAIGN_CAP_18_PLUS;
}

export function computeNeedsMentoring(age, targetAmount) {
  const numericTarget = Number(targetAmount || 0);
  if (typeof age !== "number" || Number.isNaN(age)) return true;
  return numericTarget > getCampaignTargetCap(age);
}

export const REVERSED_PAYMENT_LABELS = Object.freeze({
  refund: "Dana dikembalikan",
  partial_refund: "Dikembalikan sebagian",
  chargeback: "Chargeback",
  partial_chargeback: "Chargeback sebagian",
});

export function isPaymentReversed(contribution) {
  return Object.hasOwn(REVERSED_PAYMENT_LABELS, contribution?.payment_status ?? "");
}

export function canViewGroupLink(campaign, viewer, memberships = []) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (viewer.role === "admin") return true;
  if (viewer.userId && Number(viewer.userId) === Number(campaign.leader_id)) return true;
  return memberships.some(
    (m) =>
      Number(m.campaign_id) === Number(campaign.id) &&
      Number(m.user_id) === Number(viewer.userId) &&
      m.status === "approved"
  );
}

export function canEditCampaign(campaign, viewer) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (viewer.role === "admin") return true;
  return Boolean(viewer.userId && Number(viewer.userId) === Number(campaign.leader_id));
}

export function canCompleteCampaign(campaign, viewer) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (campaign.status !== "active") return false;
  if (viewer.role === "admin") return true;
  return Boolean(viewer.userId && Number(viewer.userId) === Number(campaign.leader_id));
}

export function canUploadProof(campaign, viewer, memberships = []) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (viewer.role === "admin") return true;
  if (viewer.userId && Number(viewer.userId) === Number(campaign.leader_id)) return true;
  return memberships.some(
    (m) =>
      Number(m.campaign_id) === Number(campaign.id) &&
      Number(m.user_id) === Number(viewer.userId) &&
      m.status === "approved"
  );
}

export function canVerifyProof(campaign, viewer) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (viewer.role === "admin") return true;
  return Boolean(viewer.userId && Number(viewer.userId) === Number(campaign.leader_id));
}

export function canDeleteProof(proof, campaign, viewer) {
  if (!proof || !viewer || viewer.role === "guest") return false;
  if (viewer.role === "admin") return true;
  const uploaderId = proof.uploader_id ?? proof.uploaded_by;
  const isUploader = Boolean(viewer.userId && Number(uploaderId) === Number(viewer.userId));
  const isOwner = Boolean(
    campaign && viewer.userId && Number(campaign.leader_id) === Number(viewer.userId)
  );
  return isUploader || isOwner;
}

export function filterVisibleContributions(contributions = [], campaign, viewer) {
  const isPrivileged = Boolean(
    viewer &&
      (viewer.role === "admin" ||
        (campaign && viewer.userId && Number(viewer.userId) === Number(campaign.leader_id)))
  );
  if (isPrivileged) return contributions;
  return contributions.filter(
    (c) => c.status === "verified" || c.payment_status === "verified" || Boolean(c.verified)
  );
}

export function validateProofFile(file) {
  if (!file) return "File gambar wajib dipilih.";
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    return "Format file harus JPG, PNG, atau WEBP.";
  }
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    return "Ukuran file maksimal 5 MB.";
  }
  return "";
}

export function hasActiveQualification(qualifications = [], userId) {
  if (!userId) return false;
  return qualifications.some(
    (q) =>
      Number(q.user_id) === Number(userId) &&
      (q.status === "pending" || q.status === "interview")
  );
}
