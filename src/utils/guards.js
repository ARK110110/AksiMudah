export function computeNeedsMentoring(age, targetAmount) {
  if (typeof age !== "number" || Number.isNaN(age)) return false;
  const target = Number(targetAmount || 0);
  if (age < 17 && target > 2_000_000) return true;
  if (age >= 17 && target > 50_000_000) return true;
  return false;
}

export function canViewGroupLink(campaign, viewer, memberships = []) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (campaign.group_link) return true;
  if (viewer.role === "admin") return true;
  if (viewer.userId && viewer.userId === campaign.leader_id) return true;
  const matching = memberships.find(
    (m) => m.campaign_id === campaign.id && m.user_id === viewer.userId
  );
  if (matching) return matching.status === "approved";
  return campaign.membership_status === "approved";
}

export function canEditCampaign(campaign, viewer) {
  if (!campaign || !viewer) return false;
  return Boolean(viewer.userId && viewer.userId === campaign.leader_id);
}

export function canCompleteCampaign(campaign, viewer) {
  if (!campaign || !viewer) return false;
  if (campaign.status !== "active") return false;
  return viewer.role === "admin" || viewer.userId === campaign.leader_id;
}

export function filterVisibleContributions(contributions, campaign, viewer) {
  if (!Array.isArray(contributions)) return [];
  const isPrivileged =
    viewer?.role === "admin" ||
    (viewer?.userId && campaign && viewer.userId === campaign.leader_id);
  if (isPrivileged) return contributions;
  return contributions.filter(
    (item) =>
      item.verified === true ||
      item.status === "verified" ||
      item.payment_status === "verified"
  );
}

export function canContributeToCampaign(campaign, viewer, memberships = []) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (campaign.status !== "active") return false;
  if (viewer.role === "admin" || viewer.userId === campaign.leader_id) return true;
  const matching = memberships.find(
    (m) => m.campaign_id === campaign.id && m.user_id === viewer.userId
  );
  return matching?.status === "approved" || campaign.membership_status === "approved";
}

export function canUploadProof(campaign, viewer, memberships = []) {
  if (!campaign || !viewer || viewer.role === "guest") return false;
  if (viewer.role === "admin" || viewer.userId === campaign.leader_id) return true;
  const matching = memberships.find(
    (m) => m.campaign_id === campaign.id && m.user_id === viewer.userId
  );
  return matching?.status === "approved" || campaign.membership_status === "approved";
}

export function canDeleteProof(proof, campaign, viewer) {
  if (!proof || !viewer || viewer.role === "guest") return false;
  if (viewer.role === "admin") return true;
  if (campaign && viewer.userId === campaign.leader_id) return true;
  return viewer.userId === (proof.uploader_id ?? proof.uploaded_by);
}

export function hasActiveQualification(qualifications, userId) {
  if (!userId || !Array.isArray(qualifications)) return false;
  return qualifications.some(
    (q) => q.user_id === userId && (q.status === "pending" || q.status === "interview")
  );
}

export function mapReviewDecisionToStatus(decision, currentStatus) {
  if (decision === "approved") return "active";
  if (decision === "needs_revision") return "needs_revision";
  if (decision === "rejected") return "rejected";
  return currentStatus;
}

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export function validateProofFile(file) {
  if (!file) return "Pilih file gambar bukti penyaluran.";
  if (!ALLOWED_MIME.includes(file.type)) {
    return "Format file harus JPG, JPEG, PNG, atau WEBP.";
  }
  if (file.size > MAX_BYTES) {
    return "Ukuran file maksimal 5 MB.";
  }
  return null;
}
