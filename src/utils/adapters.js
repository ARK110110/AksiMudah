export function normalizeUserProfile(raw) {
  if (!raw) return null;
  const fullName = raw.full_name || "Pengguna";
  const initials =
    raw.initials ||
    fullName
      .split(" ")
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("") ||
    "AK";

  return {
    id: raw.id ?? raw.userId ?? null,
    userId: raw.id ?? raw.userId ?? null,
    full_name: fullName,
    email: raw.email ?? null,
    phone: raw.phone ?? null,
    birth_date: raw.birth_date ?? null,
    age: raw.age ?? null,
    age_tier: raw.age_tier ?? null,
    role: raw.role || "user",
    avatar_url: raw.avatar_url || null,
    initials,
    label: raw.label || `${fullName} (${raw.age_tier || raw.role})`,
  };
}

export function normalizeCampaign(raw) {
  if (!raw) return null;
  const collected = Number(raw.live_collected_amount ?? raw.collected_amount ?? 0);
  const leaderName = raw.leader_name || `Leader #${raw.leader_id}`;
  const initials =
    raw.leader_initials ||
    leaderName
      .split(" ")
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("") ||
    "LD";

  return {
    ...raw,
    leader_name: leaderName,
    leader_initials: initials,
    collected_amount: collected,
    live_collected_amount: collected,
    needs_mentoring: Boolean(raw.needs_mentoring),
    cover_image: raw.cover_image || raw.image_url || "https://res.cloudinary.com/j3vazowg/image/upload/v1798071115/download_1.jpg",
  };
}

export function normalizeContribution(raw) {
  if (!raw) return null;
  const isVerified = raw.status === "verified" || raw.payment_status === "verified" || Boolean(raw.verified);
  return {
    ...raw,
    contributor_name: raw.contributor_name || raw.donor_name || "Donatur",
    notes: raw.notes ?? raw.description ?? "",
    verified: isVerified,
    payment_status: raw.payment_status || (isVerified ? "verified" : "pledged"),
  };
}

export function normalizeProof(raw) {
  if (!raw) return null;
  return {
    ...raw,
    uploader_id: raw.uploader_id ?? raw.uploaded_by,
    verified_by_leader: Boolean(raw.verified_by_leader),
  };
}

export function normalizeReview(raw) {
  if (!raw) return null;
  return {
    ...raw,
    decision: raw.decision ?? raw.status,
  };
}

export function normalizeQualification(raw) {
  if (!raw) return null;
  return {
    ...raw,
    applicant_name: raw.applicant_name || raw.full_name || `User #${raw.user_id}`,
    applicant_email: raw.applicant_email || raw.email || "",
  };
}