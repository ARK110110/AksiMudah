"use client";

import Image from "next/image";
import { useState } from "react";
import {
  IconCamera,
  IconCheck,
  IconClose,
  IconLock,
  IconMapPin,
  IconShieldCheck,
  IconTrash,
  IconUpload,
  IconUsers,
} from "../../src/components/Icons";
import {
  CAMPAIGN_STATUS_LABELS,
  CONTRIBUTION_TYPE_LABELS,
} from "../../src/services/contracts";
import {
  calcProgressPercent,
  formatDateID,
  formatRupiah,
} from "../../src/utils/format";
import {
  canCompleteCampaign,
  canDeleteProof,
  canEditCampaign,
  canUploadProof,
  canViewGroupLink,
  filterVisibleContributions,
  validateProofFile,
} from "../../src/utils/guards";

export default function CampaignDetailDrawer({
  campaign,
  viewer,
  memberships = [],
  contributions = [],
  proofs = [],
  reviews = [],
  onClose,
  onDonate,
  onUpdateCampaign,
  onCompleteCampaign,
  onJoinCampaign,
  onReviewMember,
  onVerifyContribution,
  onUploadProof,
  onVerifyProof,
  onDeleteProof,
}) {
  const [sectionTab, setSectionTab] = useState("overview");
  const [donationPlan, setDonationPlan] = useState("");
  const [proofCaption, setProofCaption] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [proofError, setProofError] = useState("");
  const [proofBusy, setProofBusy] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [joinBusy, setJoinBusy] = useState(false);
  const [editDesc, setEditDesc] = useState(campaign?.description || "");
  const [editContact, setEditContact] = useState(campaign?.leader_contact || "");
  const [editGroupLink, setEditGroupLink] = useState(campaign?.group_link || "");
  const [isEditing, setIsEditing] = useState(false);

  if (!campaign) return null;

  const isAdmin = viewer?.role === "admin";
  const isOwner = Boolean(viewer?.userId && viewer.userId === campaign.leader_id);
  const isGuest = !viewer || viewer.role === "guest";
  const showGroupLink = canViewGroupLink(campaign, viewer, memberships);
  const allowEdit = canEditCampaign(campaign, viewer);
  const allowComplete = canCompleteCampaign(campaign, viewer);
  const allowUploadProof = canUploadProof(campaign, viewer, memberships);

  const campaignMemberships = memberships.filter((m) => m.campaign_id === campaign.id);
  const myMembership = campaignMemberships.find((m) => m.user_id === viewer?.userId);
  const campaignContributions = filterVisibleContributions(
    contributions.filter((c) => c.campaign_id === campaign.id),
    campaign,
    viewer
  );
  const campaignProofs = proofs.filter((p) => p.campaign_id === campaign.id);
  const campaignReviews = reviews.filter((r) => r.campaign_id === campaign.id);
  const topDonors = [...campaignContributions]
    .filter((c) => c.type === "money" && Number(c.amount) > 0)
    .sort((a, b) => Number(b.amount) - Number(a.amount))
    .slice(0, 5);

  const collected = Number(
    campaign.live_collected_amount ?? campaign.collected_amount ?? 0
  );
  const target = Number(campaign.target_amount || 0);
  const pct = calcProgressPercent(collected, target);

  async function handleProofSubmit(e) {
    e.preventDefault();
    setProofError("");
    const err = validateProofFile(proofFile);
    if (err) {
      setProofError(err);
      return;
    }
    if (!proofCaption.trim()) {
      setProofError("Caption bukti penyaluran wajib diisi.");
      return;
    }
    setProofBusy(true);
    try {
      await onUploadProof({
        campaign_id: campaign.id,
        caption: proofCaption.trim(),
        file: proofFile,
        image_url: URL.createObjectURL(proofFile),
        verified_by_leader: isOwner,
      });
      setProofCaption("");
      setProofFile(null);
    } catch (uploadErr) {
      setProofError(uploadErr?.message || "Gagal mengunggah bukti penyaluran.");
    } finally {
      setProofBusy(false);
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    await onUpdateCampaign(campaign.id, {
      description: editDesc.trim(),
      leader_contact: editContact.trim(),
      group_link: editGroupLink.trim() || null,
    });
    setIsEditing(false);
  }

  async function handleJoinSubmit(e) {
    e.preventDefault();
    setJoinError("");
    if (donationPlan.trim().length < 5) {
      setJoinError("Rencana kontribusi minimal 5 karakter.");
      return;
    }
    setJoinBusy(true);
    try {
      await onJoinCampaign(campaign.id, donationPlan.trim());
      setDonationPlan("");
    } catch (err) {
      setJoinError(err?.message || "Gagal mengajukan bergabung.");
    } finally {
      setJoinBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail kampanye ${campaign.title}`}
    >
      <button
        type="button"
        aria-label="Tutup detail kampanye"
        onClick={onClose}
        className="fixed inset-0 bg-carbon/60 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex h-full w-full max-w-3xl flex-col overflow-y-auto bg-canvas shadow-2xl">
        <div className="relative h-64 w-full shrink-0 overflow-hidden bg-evergreen">
          <Image
            src={campaign.cover_image || "/images/hero-donation.jpg"}
            alt={campaign.title}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-evergreen via-evergreen/45 to-carbon/20"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-surface/95 text-carbon shadow-md hover:bg-surface"
          >
            <IconClose className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-6 bottom-6 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-olive">
                {campaign.category_name}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-evergreen px-3 py-1 text-xs font-bold text-surface ring-1 ring-cream/30">
                <IconShieldCheck className="h-3.5 w-3.5 text-gold" />
                {CAMPAIGN_STATUS_LABELS[campaign.status] || campaign.status}
              </span>
              {campaign.needs_mentoring && (
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-evergreen">
                  Didampingi Mentor
                </span>
              )}
            </div>
            <h2 className="text-2xl font-extrabold leading-tight text-surface sm:text-3xl">
              {campaign.title}
            </h2>
            <p className="flex items-center gap-2 text-sm text-cream/90">
              <IconMapPin className="h-4 w-4 text-gold" />
              <span>
                {campaign.location} · Penerima: {campaign.beneficiary_name}
              </span>
            </p>
          </div>
        </div>

        <div className="sticky top-0 z-20 flex shrink-0 gap-2 overflow-x-auto border-b border-olive/20 bg-surface px-6 py-4">
          {[
            { id: "overview", label: "Ringkasan & Grup" },
            { id: "members", label: `Tim (${campaignMemberships.length})` },
            {
              id: "contributions",
              label: `Kontribusi (${campaignContributions.length})`,
            },
            { id: "proofs", label: `Bukti (${campaignProofs.length})` },
            ...(isOwner || isAdmin
              ? [{ id: "reviews", label: `Moderasi (${campaignReviews.length})` }]
              : []),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionTab(tab.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                sectionTab === tab.id
                  ? "bg-evergreen text-surface"
                  : "bg-canvas text-carbon hover:bg-cream"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-6 p-6">
          <div className="rounded-3xl border border-olive/25 bg-surface p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-olive">
                  Dana Terkumpul
                </p>
                <p className="mt-1 text-3xl font-extrabold text-evergreen tabular-num">
                  {formatRupiah(collected)}
                </p>
                <p className="mt-1 text-sm text-olive tabular-num">
                  dari target {formatRupiah(target)} ({pct}%)
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {allowComplete && (
                  <button
                    type="button"
                    onClick={() => onCompleteCampaign(campaign.id)}
                    className="h-12 rounded-full border-2 border-evergreen px-6 text-sm font-bold text-evergreen hover:bg-evergreen hover:text-surface"
                  >
                    Tandai Selesai
                  </button>
                )}
                <button
                  type="button"
                  disabled={campaign.status !== "active"}
                  onClick={() => onDonate(campaign)}
                  className="h-12 rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover disabled:opacity-45"
                >
                  Donasi Sekarang
                </button>
              </div>
            </div>
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-cream">
              <div
                className="h-full rounded-full bg-evergreen transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {sectionTab === "overview" && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-olive/25 bg-surface p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-lg font-bold text-evergreen">
                    Deskripsi &amp; Kontak Leader
                  </h3>
                  {allowEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditDesc(campaign.description);
                        setEditContact(campaign.leader_contact || "");
                        setEditGroupLink(campaign.group_link || "");
                        setIsEditing(!isEditing);
                      }}
                      className="rounded-full border border-evergreen/30 px-4 py-1 text-sm font-bold text-evergreen hover:bg-canvas"
                    >
                      {isEditing ? "Batal Edit" : "Edit"}
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form onSubmit={handleSaveEdit} className="space-y-4">
                    <textarea
                      rows={3}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full rounded-2xl border border-olive/35 bg-canvas p-4 text-base"
                    />
                    <input
                      type="text"
                      value={editContact}
                      onChange={(e) => setEditContact(e.target.value)}
                      placeholder="Kontak leader"
                      className="h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                    />
                    <input
                      type="url"
                      value={editGroupLink}
                      onChange={(e) => setEditGroupLink(e.target.value)}
                      placeholder="https://chat.whatsapp.com/..."
                      className="h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                    />
                    <button
                      type="submit"
                      className="h-12 rounded-full bg-gold px-6 text-base font-bold text-carbon"
                    >
                      Simpan Perubahan
                    </button>
                  </form>
                ) : (
                  <>
                    <p className="text-base leading-relaxed text-carbon">
                      {campaign.description}
                    </p>
                    <div className="grid gap-4 border-t border-olive/15 pt-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-olive">Leader Kampanye</p>
                        <p className="text-base font-bold text-evergreen">
                          {campaign.leader_name}
                        </p>
                        <p className="text-sm text-carbon/75">
                          {campaign.leader_contact || "Kontak tersedia setelah bergabung"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-olive">Dibuat Pada</p>
                        <p className="text-base font-bold text-evergreen">
                          {formatDateID(campaign.created_at)}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div
                className={`rounded-3xl border p-6 ${
                  showGroupLink
                    ? "border-evergreen/30 bg-evergreen-soft"
                    : "border-olive/25 bg-cream"
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-evergreen text-gold">
                    <IconLock className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-evergreen">
                      Tautan Grup Koordinasi
                    </p>
                    {showGroupLink && campaign.group_link ? (
                      <a
                        href={campaign.group_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block break-all text-base font-bold text-evergreen underline decoration-gold decoration-2"
                      >
                        {campaign.group_link}
                      </a>
                    ) : (
                      <p className="mt-2 text-base text-carbon/85">
                        Tautan grup hanya tampil untuk anggota yang sudah disetujui, leader, atau admin.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-olive/25 bg-surface p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-evergreen">
                    Top Donatur Uang
                  </h3>
                  <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-evergreen">
                    {topDonors.length} donatur
                  </span>
                </div>
                {topDonors.length === 0 ? (
                  <p className="text-sm text-olive">
                    Belum ada donasi uang tercatat. Jadilah donatur pertama!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {topDonors.map((donor, idx) => (
                      <div
                        key={donor.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-olive/15 bg-canvas px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                              idx === 0
                                ? "bg-gold text-carbon"
                                : "bg-evergreen text-cream"
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-evergreen">
                              {donor.contributor_name || donor.donor_name || "Donatur"}
                            </p>
                            <p className="text-xs text-olive">
                              {donor.verified ? "Terverifikasi" : donor.payment_status || "Baru berdonasi"}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-extrabold text-evergreen tabular-num">
                          {formatRupiah(donor.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {sectionTab === "members" && (
            <div className="space-y-6">
              {!isGuest && !isOwner && (
                <div className="rounded-3xl border border-olive/25 bg-surface p-6">
                  <h3 className="text-lg font-bold text-evergreen">
                    Ajukan Bergabung ke Tim
                  </h3>
                  {myMembership ? (
                    <div className="mt-4 rounded-2xl bg-cream p-4 text-base text-evergreen">
                      Status pengajuan Anda:{" "}
                      <strong className="uppercase">{myMembership.status}</strong> —{" "}
                      {myMembership.donation_plan}
                    </div>
                  ) : (
                    <form onSubmit={handleJoinSubmit} className="mt-4 space-y-4">
                      <textarea
                        rows={2}
                        value={donationPlan}
                        onChange={(e) => setDonationPlan(e.target.value)}
                        placeholder="Tuliskan rencana kontribusi, mis: membantu pengemasan dan dokumentasi..."
                        className="w-full rounded-2xl border border-olive/35 bg-canvas p-4 text-base"
                      />
                      {joinError && (
                        <p className="text-sm font-semibold text-red-700">{joinError}</p>
                      )}
                      <button
                        type="submit"
                        disabled={joinBusy}
                        className="h-12 rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover disabled:opacity-60"
                      >
                        {joinBusy ? "Mengirim..." : "Kirim Pengajuan Anggota"}
                      </button>
                    </form>
                  )}
                </div>
              )}

              <div className="rounded-3xl border border-olive/25 bg-surface p-6">
                <div className="flex items-center gap-2">
                  <IconUsers className="h-5 w-5 text-evergreen" />
                  <h3 className="text-lg font-bold text-evergreen">
                    Daftar Anggota &amp; Pendaftar
                  </h3>
                </div>
                {isOwner || isAdmin ? (
                  <div className="mt-4 space-y-4">
                    {campaignMemberships.length === 0 ? (
                      <p className="text-base text-olive">Belum ada pendaftar anggota.</p>
                    ) : (
                      campaignMemberships.map((m) => (
                        <div
                          key={m.id}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-olive/20 bg-canvas p-4"
                        >
                          <div className="space-y-1">
                            <p className="text-base font-bold text-evergreen">
                              {m.applicant_name || m.full_name || `User #${m.user_id}`}{" "}
                              <span className="ml-2 rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-evergreen">
                                {m.status}
                              </span>
                            </p>
                            <p className="text-sm text-olive">
                              {m.email} · {m.phone}
                            </p>
                            <p className="text-sm text-carbon">{m.donation_plan}</p>
                          </div>
                          {isOwner && m.status === "requested" && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => onReviewMember(m.id, "rejected")}
                                className="h-10 rounded-full border border-olive/40 px-4 text-sm font-bold text-carbon hover:bg-surface"
                              >
                                Tolak
                              </button>
                              <button
                                type="button"
                                onClick={() => onReviewMember(m.id, "approved")}
                                className="h-10 rounded-full bg-evergreen px-4 text-sm font-bold text-surface"
                              >
                                Setujui
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-base text-olive">
                    Detail kontak pendaftar hanya dapat dilihat oleh leader kampanye atau admin.
                  </p>
                )}
              </div>
            </div>
          )}

          {sectionTab === "contributions" && (
            <div className="rounded-3xl border border-olive/25 bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-evergreen">
                  Daftar Kontribusi
                </h3>
                <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-olive">
                  {isOwner || isAdmin
                    ? "Semua catatan"
                    : "Kontribusi terverifikasi"}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {campaignContributions.length === 0 ? (
                  <p className="text-base text-olive">
                    Belum ada kontribusi yang dapat ditampilkan.
                  </p>
                ) : (
                  campaignContributions.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-olive/20 bg-canvas p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-evergreen">
                            {c.contributor_name}
                          </span>
                          <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-olive">
                            {CONTRIBUTION_TYPE_LABELS[c.type] || c.type}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              c.verified
                                ? "bg-evergreen text-surface"
                                : "bg-cream text-evergreen"
                            }`}
                          >
                            {c.payment_status}
                          </span>
                        </div>
                        <p className="text-sm text-carbon">{c.notes}</p>
                        {c.type === "money" && (
                          <p className="text-base font-extrabold text-evergreen tabular-num">
                            {formatRupiah(c.amount)}
                          </p>
                        )}
                      </div>

                      {isOwner && !c.verified && (
                        <button
                          type="button"
                          onClick={() => onVerifyContribution(c.id)}
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-evergreen px-4 text-sm font-bold text-surface hover:bg-evergreen-deep"
                        >
                          <IconCheck className="h-4 w-4 text-gold" />
                          <span>Verifikasi</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {sectionTab === "proofs" && (
            <div className="space-y-6">
              {allowUploadProof && (
                <form
                  onSubmit={handleProofSubmit}
                  className="rounded-3xl border border-olive/25 bg-surface p-6 space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <IconCamera className="h-5 w-5 text-evergreen" />
                    <h3 className="text-lg font-bold text-evergreen">
                      Unggah Bukti Penyaluran
                    </h3>
                  </div>
                  <input
                    type="text"
                    value={proofCaption}
                    onChange={(e) => setProofCaption(e.target.value)}
                    placeholder="Caption kegiatan penyaluran..."
                    className="h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                  />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                    className="block w-full rounded-2xl border border-dashed border-olive/45 bg-canvas p-4 text-sm"
                  />
                  {proofError && (
                    <p className="text-sm font-semibold text-red-700">{proofError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={proofBusy}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover disabled:opacity-60"
                  >
                    <IconUpload className="h-4 w-4" />
                    <span>{proofBusy ? "Mengunggah..." : "Unggah Bukti (maks. 5 MB)"}</span>
                  </button>
                </form>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {campaignProofs.length === 0 ? (
                  <p className="rounded-3xl border border-olive/20 bg-surface p-6 text-base text-olive sm:col-span-2">
                    Belum ada bukti penyaluran untuk kampanye ini.
                  </p>
                ) : (
                  campaignProofs.map((proof) => (
                    <article
                      key={proof.id}
                      className="overflow-hidden rounded-3xl border border-olive/25 bg-surface"
                    >
                      <div className="relative h-48 w-full bg-cream">
                        <Image
                          src={proof.image_url}
                          alt={proof.caption || "Bukti penyaluran"}
                          fill
                          unoptimized={
                            proof.image_url?.startsWith("blob:") ||
                            proof.image_url?.startsWith("http")
                          }
                          sizes="(max-width: 768px) 100vw, 360px"
                          className="object-cover"
                        />
                        <span
                          className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-bold ${
                            proof.verified_by_leader
                              ? "bg-evergreen text-surface"
                              : "bg-cream text-evergreen"
                          }`}
                        >
                          {proof.verified_by_leader ? "Terverifikasi" : "Menunggu"}
                        </span>
                      </div>
                      <div className="space-y-2 p-4">
                        <p className="text-base text-carbon">{proof.caption}</p>
                        <p className="text-xs font-medium text-olive">
                          Oleh {proof.uploader_name} · {formatDateID(proof.created_at)}
                        </p>
                        <div className="flex items-center gap-2 pt-2">
                          {isOwner && !proof.verified_by_leader && (
                            <button
                              type="button"
                              onClick={() => onVerifyProof(proof.id)}
                              className="h-10 rounded-full bg-evergreen px-4 text-xs font-bold text-surface"
                            >
                              Verifikasi Bukti
                            </button>
                          )}
                          {canDeleteProof(proof, campaign, viewer) && (
                            <button
                              type="button"
                              onClick={() => onDeleteProof(proof.id)}
                              aria-label="Hapus bukti"
                              className="inline-flex h-10 items-center gap-1 rounded-full border border-red-300 px-4 text-xs font-bold text-red-700 hover:bg-red-50"
                            >
                              <IconTrash className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {sectionTab === "reviews" && (isOwner || isAdmin) && (
            <div className="rounded-3xl border border-olive/25 bg-surface p-6 space-y-4">
              <h3 className="text-lg font-bold text-evergreen">
                Riwayat Moderasi
              </h3>
              {campaignReviews.length === 0 ? (
                <p className="text-base text-olive">Belum ada catatan review admin.</p>
              ) : (
                campaignReviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-olive/20 bg-canvas p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-evergreen">
                        {r.reviewer_name}
                      </span>
                      <span className="rounded-full bg-cream px-3 py-0.5 text-xs font-bold text-evergreen">
                        {r.decision}
                      </span>
                    </div>
                    <p className="text-base text-carbon">{r.note}</p>
                    <p className="text-xs text-olive">{formatDateID(r.created_at)}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
