"use client";

import { useState } from "react";
import {
  IconAward,
  IconCheck,
  IconPlus,
  IconShieldCheck,
  IconTrash,
  IconWallet,
} from "../../src/components/Icons";
import {
  CAMPAIGN_STATUS_LABELS,
  GUARANTOR_RELATION_LABELS,
  QUALIFICATION_STATUS_LABELS,
} from "../../src/services/contracts";
import {
  calcProgressPercent,
  formatDateTimeWIB,
  formatRupiah,
  formatRupiahCompact,
} from "../../src/utils/format";
import { canCompleteCampaign } from "../../src/utils/guards";
import InterviewScheduler from "./InterviewScheduler";
import Modal from "./Modal";

export default function DashboardWorkspace({
  viewer,
  campaigns,
  categories,
  qualifications,
  onSelectCampaign,
  onCompleteCampaign,
  onReviewCampaign,
  onReviewQualification,
  onAddCategory,
  onDeleteCategory,
  onDeactivateCampaign,
}) {
  const [subTab, setSubTab] = useState("campaigns");
  const [qualFilter, setQualFilter] = useState("all");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [catError, setCatError] = useState("");
  const [reviewingId, setReviewingId] = useState(null);
  const [reviewNote, setReviewNote] = useState("");
  const [campaignSearch, setCampaignSearch] = useState("");
  const [deactivatingId, setDeactivatingId] = useState(null);
  const [deactivateError, setDeactivateError] = useState("");
  const [deactivateBusy, setDeactivateBusy] = useState(false);

  const [qualReviewDrafts, setQualReviewDrafts] = useState({});

  const isAdmin = viewer?.role === "admin";
  const activeCount = campaigns.filter((c) => c.status === "active").length;
  const pendingCount = campaigns.filter((c) => c.status === "pending_approval").length;
  const completedCount = campaigns.filter((c) => c.status === "completed").length;
  const revisionCount = campaigns.filter((c) => c.status === "needs_revision").length;
  const inactiveCount = campaigns.filter((c) => c.status === "inactive").length;
  const mentoredCount = campaigns.filter((c) => c.needs_mentoring).length;

  const approvedCampaigns = campaigns.filter(
    (c) => c.status === "active" || c.status === "completed" || c.status === "inactive"
  );
  const totalVerified = approvedCampaigns.reduce(
    (sum, c) => sum + Number(c.live_collected_amount ?? c.collected_amount ?? 0),
    0
  );
  const totalTarget = approvedCampaigns.reduce((sum, c) => sum + Number(c.target_amount || 0), 0);
  const overallPct = calcProgressPercent(totalVerified, totalTarget);

  const filteredQuals = qualifications.filter((q) =>
    qualFilter === "all" ? true : q.status === qualFilter
  );

  const term = campaignSearch.trim().toLowerCase();
  const shownCampaigns = term
    ? campaigns.filter((c) =>
        [c.title, c.location, c.leader_name, c.category_name]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(term))
      )
    : campaigns;

  const reviewing = campaigns.find((c) => c.id === reviewingId);
  const deactivating = campaigns.find((c) => c.id === deactivatingId);

  function submitReview(decision) {
    onReviewCampaign(reviewing.id, decision, reviewNote);
    setReviewingId(null);
  }

  async function handleConfirmDeactivate() {
    setDeactivateBusy(true);
    setDeactivateError("");
    try {
      await onDeactivateCampaign(deactivating.id);
      setDeactivatingId(null);
    } catch (err) {
      setDeactivateError(err?.message || "Gagal menonaktifkan kampanye.");
    } finally {
      setDeactivateBusy(false);
    }
  }

  function getQualDraft(q) {
    return (
      qualReviewDrafts[q.id] || {
        guarantor_confirmed: Boolean(q.guarantor_confirmed),
        guarantor_note: q.guarantor_note || "",
        verification_note: q.verification_note || "",
      }
    );
  }

  function updateQualDraft(id, patch) {
    setQualReviewDrafts((prev) => ({
      ...prev,
      [id]: { ...getQualDraft({ id }), ...prev[id], ...patch },
    }));
  }

  async function handleCategorySubmit(e) {
    e.preventDefault();
    setCatError("");
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      setCatError("Nama kategori minimal 2 karakter.");
      return;
    }
    const exists = categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setCatError("Nama kategori sudah terdaftar.");
      return;
    }
    try {
      await onAddCategory(trimmed);
      setNewCategoryName("");
    } catch (err) {
      setCatError(err?.message || "Gagal menambahkan kategori.");
    }
  }

  async function handleCategoryRemove(cat) {
    setCatError("");
    const used = campaigns.some((c) => c.category_id === cat.id);
    if (used) {
      setCatError(`Kategori "${cat.name}" masih digunakan oleh kampanye.`);
      return;
    }
    try {
      await onDeleteCategory(cat.id);
    } catch (err) {
      setCatError(err?.message || "Gagal menghapus kategori.");
    }
  }

  const pipelineStats = [
    { label: "Aktif", count: activeCount, color: "bg-evergreen" },
    { label: "Menunggu", count: pendingCount, color: "bg-gold" },
    { label: "Perlu Revisi", count: revisionCount, color: "bg-olive" },
    { label: "Selesai", count: completedCount, color: "bg-evergreen/45" },
    { label: "Nonaktif", count: inactiveCount, color: "bg-carbon/30" },
  ];

  const miniBars = [38, 56, 44, 72, 66, 84, Math.max(24, overallPct)];

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-evergreen">Dashboard</h2>
          <p className="mt-2 max-w-xl text-base text-carbon/80">
            {isAdmin
              ? "Kelola kampanye, moderasi pengajuan, kualifikasi leader, dan kategori."
              : "Dana terverifikasi dari kampanye yang Anda pimpin."}
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:rounded-full sm:border sm:border-olive/25 sm:bg-surface sm:p-2">
          {[
            { id: "campaigns", label: `Kampanye (${campaigns.length})` },
            ...(isAdmin
              ? [
                  { id: "qualifications", label: `Kualifikasi (${qualifications.length})` },
                  { id: "categories", label: `Kategori (${categories.length})` },
                ]
              : []),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`h-11 rounded-xl border px-3 text-sm font-bold transition sm:h-10 sm:rounded-full sm:border-0 sm:px-4 ${
                subTab === tab.id
                  ? "border-evergreen bg-evergreen text-surface"
                  : "border-olive/30 bg-surface text-carbon hover:bg-cream"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={isAdmin ? "grid gap-4 lg:grid-cols-12" : "grid gap-4"}>
        <div className="flex flex-col justify-between rounded-3xl bg-evergreen p-6 text-surface shadow-md lg:col-span-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-cream/80">Total Dana Terverifikasi</p>
              <p className="mt-2 text-3xl font-extrabold text-surface tabular-num sm:text-4xl">
                {formatRupiah(totalVerified)}
              </p>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold text-carbon">
              <IconWallet className="h-6 w-6" />
            </span>
          </div>

          <div className="mt-6 flex items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-cream/15 px-3 py-1 text-xs font-bold text-gold">
                {overallPct}% dari {formatRupiahCompact(totalTarget)}
              </span>
              <p className="mt-2 text-xs text-cream/70">Dari kampanye aktif, selesai, dan nonaktif</p>
            </div>
            <div className="flex h-14 items-end gap-2" aria-hidden="true">
              {miniBars.map((h, i) => (
                <div
                  key={i}
                  className={`w-3 rounded-t-md ${
                    i === miniBars.length - 1 ? "bg-gold" : "bg-cream/35"
                  }`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        {isAdmin && (
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          <div className="flex flex-col justify-between rounded-3xl border border-olive/25 bg-surface p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-olive">Kampanye Aktif</p>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-evergreen-soft text-evergreen">
                <IconShieldCheck className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-6">
              <p className="text-4xl font-extrabold text-evergreen tabular-num">{activeCount}</p>
              <p className="mt-1 text-xs text-olive">{completedCount} selesai tersalurkan</p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-olive/25 bg-cream p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-evergreen">Menunggu Review</p>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-evergreen">
                <IconAward className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-6">
              <p className="text-4xl font-extrabold text-evergreen tabular-num">{pendingCount}</p>
              <p className="mt-1 text-xs text-carbon/75">{revisionCount} perlu revisi</p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-olive/25 bg-surface p-6">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-olive">Pendampingan</p>
              <span className="inline-flex whitespace-nowrap rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-evergreen">
                Mentor
              </span>
            </div>
            <div className="mt-4">
              <p className="text-4xl font-extrabold text-evergreen tabular-num">{mentoredCount}</p>
              <p className="mt-1 text-xs text-olive">Kampanye didampingi</p>
            </div>
          </div>

          <div className="rounded-3xl border border-olive/25 bg-surface p-6 sm:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-evergreen">Distribusi Kampanye</p>
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-carbon/80">
                {pipelineStats.map((s) => (
                  <span key={s.label} className="inline-flex items-center gap-1.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
                    {s.label}: {s.count}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-canvas">
              {pipelineStats.map((s) => {
                const width = campaigns.length > 0 ? (s.count / campaigns.length) * 100 : 0;
                if (width <= 0) return null;
                return <div key={s.label} className={`${s.color} transition-all`} style={{ width: `${width}%` }} />;
              })}
            </div>
          </div>
        </div>
        )}
      </div>

      {subTab === "campaigns" && (
        <div className="rounded-3xl border border-olive/25 bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-evergreen">{isAdmin ? "Antrean & Moderasi Kampanye" : "Kampanye Saya"}</h3>
            <span className="text-sm text-olive">Klik judul untuk membuka detail, bukti, dan anggota</span>
          </div>

          <input
            type="search"
            value={campaignSearch}
            onChange={(e) => setCampaignSearch(e.target.value)}
            aria-label="Cari kampanye"
            placeholder="Cari judul, lokasi, leader, atau kategori..."
            className="mt-4 h-11 w-full rounded-full border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none sm:max-w-md"
          />

          <div className="mt-6 overflow-x-auto">
            <table className="block w-full text-left text-base md:table md:min-w-[680px]">
              <thead className="hidden md:table-header-group">
                <tr className="border-b border-olive/25 text-xs font-bold uppercase tracking-wider text-olive">
                  <th className="py-4 pr-4">Kampanye</th>
                  <th className="py-4 pr-4">Dana</th>
                  <th className="py-4 pr-4">Status</th>
                  <th className="py-4 pr-4">Mentor</th>
                  <th className="py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {shownCampaigns.length === 0 && (
                  <tr className="block md:table-row">
                    <td colSpan={5} className="block py-6 text-center text-olive md:table-cell">
                      {term ? "Tidak ada kampanye yang cocok." : "Belum ada kampanye."}
                    </td>
                  </tr>
                )}
                {shownCampaigns.map((c) => {
                  const pct = calcProgressPercent(
                    c.live_collected_amount ?? c.collected_amount,
                    c.target_amount
                  );
                  return (
                    <tr key={c.id} className="block border-b border-olive/15 py-4 last:border-b-0 md:table-row md:py-0">
                      <td className="block py-2 md:table-cell md:py-4 md:pr-4">
                        <button
                          type="button"
                          onClick={() => onSelectCampaign(c)}
                          className="text-left font-bold text-evergreen hover:underline"
                        >
                          {c.title}
                        </button>
                        <p className="text-sm text-olive">
                          {c.category_name} · {c.location} · {c.leader_name}
                        </p>
                      </td>
                      <td className="block py-2 md:table-cell md:py-4 md:pr-4">
                        <p className="text-sm font-bold text-evergreen tabular-num">
                          {(isAdmin ? formatRupiahCompact : formatRupiah)(
                            c.live_collected_amount ?? c.collected_amount
                          )}
                        </p>
                        <div className="mt-1 h-2 w-24 overflow-hidden rounded-full bg-cream">
                          <div className="h-full bg-evergreen" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="block py-2 md:table-cell md:py-4 md:pr-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            c.status === "active"
                              ? "bg-evergreen text-surface"
                              : c.status === "completed"
                                ? "bg-evergreen-soft text-evergreen"
                                : "bg-cream text-evergreen"
                          }`}
                        >
                          {CAMPAIGN_STATUS_LABELS[c.status] || c.status}
                        </span>
                      </td>
                      <td className="block py-2 text-sm font-semibold text-carbon md:table-cell md:py-4 md:pr-4">
                        <span className="text-olive md:hidden">Mentor: </span>
                        {c.needs_mentoring ? "Ya" : "Mandiri"}
                      </td>
                      <td className="block py-2 md:table-cell md:py-4 md:text-right">
                        <div className="flex flex-wrap items-center gap-2 md:justify-end">
                          {isAdmin && c.status !== "completed" && (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewingId(c.id);
                                setReviewNote("");
                              }}
                              className="h-10 rounded-full border border-evergreen/35 px-4 text-sm font-bold text-evergreen hover:bg-cream"
                            >
                              Moderasi
                            </button>
                          )}
                          {canCompleteCampaign(c, viewer) && (
                            <button
                              type="button"
                              onClick={() => onCompleteCampaign(c.id)}
                              className="h-10 rounded-full bg-evergreen px-4 text-sm font-bold text-surface hover:bg-evergreen-deep"
                            >
                              Selesaikan
                            </button>
                          )}
                          {isAdmin && c.status === "active" && (
                            <button
                              type="button"
                              onClick={() => {
                                setDeactivateError("");
                                setDeactivatingId(c.id);
                              }}
                              className="h-10 rounded-full border border-red-300 px-4 text-sm font-bold text-red-700 hover:bg-red-50"
                            >
                              Nonaktifkan
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reviewing && (
        <Modal title="Moderasi kampanye" onClose={() => setReviewingId(null)}>
          <p className="text-base font-semibold text-carbon">{reviewing.title}</p>
          <textarea
            rows={3}
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            aria-label="Catatan moderasi"
            placeholder="Catatan moderasi admin..."
            className="w-full rounded-xl border border-olive/35 bg-canvas p-3 text-sm"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewingId(null)}
              className="h-10 rounded-full px-4 text-sm font-bold text-olive"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => submitReview("needs_revision")}
              className="h-10 rounded-full border border-olive/40 bg-surface px-4 text-sm font-bold text-carbon"
            >
              Perlu Revisi
            </button>
            <button
              type="button"
              onClick={() => submitReview("rejected")}
              className="h-10 rounded-full border border-red-300 bg-red-50 px-4 text-sm font-bold text-red-700"
            >
              Tolak
            </button>
            <button
              type="button"
              onClick={() => submitReview("approved")}
              className="h-10 rounded-full bg-gold px-4 text-sm font-bold text-carbon"
            >
              Setujui → Aktif
            </button>
          </div>
        </Modal>
      )}

      {deactivating && (
        <Modal
          title="Nonaktifkan kampanye?"
          onClose={() => !deactivateBusy && setDeactivatingId(null)}
        >
          <p className="text-base text-carbon">
            &ldquo;{deactivating.title}&rdquo; akan disembunyikan dari publik dan tidak bisa menerima donasi.
            Data dan dana tetap tersimpan. Untuk mengaktifkan lagi, pilih Moderasi lalu Setujui.
          </p>
          {deactivateError && (
            <p role="alert" className="text-sm font-semibold text-red-700">
              {deactivateError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={deactivateBusy}
              onClick={() => setDeactivatingId(null)}
              className="h-10 rounded-full border border-olive/40 px-4 text-sm font-bold text-carbon"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deactivateBusy}
              onClick={handleConfirmDeactivate}
              className="h-10 rounded-full bg-red-700 px-4 text-sm font-bold text-surface disabled:opacity-60"
            >
              {deactivateBusy ? "Memproses..." : "Nonaktifkan"}
            </button>
          </div>
        </Modal>
      )}

      {subTab === "qualifications" && isAdmin && (
        <div className="rounded-3xl border border-olive/25 bg-surface p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-evergreen">Pengajuan Kualifikasi Leader</h3>
            <div className="relative shrink-0">
                <select
                  value={qualFilter}
                  onChange={(e) => setQualFilter(e.target.value)}
                  className="h-10 rounded-full border border-olive/35 bg-canvas px-4 text-sm font-semibold text-carbon appearance-none pr-9"
                  >
                  <option value="all">Semua status</option>
                  <option value="pending">pending</option>
                  <option value="interview">interview</option>
                  <option value="approved">approved</option>
                  <option value="rejected">rejected</option>
                </select>
                <svg
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-evergreen"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
          </div>

          <div className="space-y-4">
            {filteredQuals.map((q) => {
              const draft = getQualDraft(q);
              return (
                <div
                  key={q.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-olive/20 bg-canvas p-6 lg:flex-row lg:items-start"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-bold text-evergreen">{q.applicant_name}</span>
                      <span className="rounded-full bg-surface px-3 py-0.5 text-xs font-bold text-olive">
                        {q.age_tier || "<18"}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                          q.status === "approved"
                            ? "bg-evergreen text-surface"
                            : "bg-cream text-evergreen"
                        }`}
                      >
                        {QUALIFICATION_STATUS_LABELS[q.status] || q.status}
                      </span>
                    </div>
                    <p className="text-sm text-olive">{q.applicant_email}</p>
                    <p className="text-base text-carbon">
                      <strong>Motivasi:</strong> {q.motivation_reason}
                    </p>
                    <p className="text-sm text-carbon/80">
                      <strong>Tanggung jawab:</strong> {q.responsibility_answers}
                    </p>

                    {q.guarantor_name && (
                      <div className="rounded-xl border border-olive/20 bg-surface p-3 text-xs text-carbon space-y-1">
                        <p className="font-bold text-evergreen">
                          Penjamin: {q.guarantor_name} (
                          {GUARANTOR_RELATION_LABELS[q.guarantor_relation] || q.guarantor_relation} ·{" "}
                          {q.guarantor_phone})
                        </p>
                        {q.status !== "approved" && q.status !== "rejected" && (
                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <label className="inline-flex items-center gap-1.5 font-semibold">
                              <input
                                type="checkbox"
                                checked={draft.guarantor_confirmed}
                                onChange={(e) =>
                                  updateQualDraft(q.id, { guarantor_confirmed: e.target.checked })
                                }
                              />
                              Konfirmasi Penjamin
                            </label>
                            <input
                              type="text"
                              value={draft.guarantor_note}
                              onChange={(e) =>
                                updateQualDraft(q.id, { guarantor_note: e.target.value })
                              }
                              placeholder="Catatan konfirmasi penjamin..."
                              className="h-8 flex-1 min-w-[200px] rounded-lg border border-olive/30 bg-canvas px-2.5 text-xs"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {q.interview_date && (
                      <p className="text-sm font-bold text-evergreen">
                        Jadwal Wawancara: {formatDateTimeWIB(q.interview_date)}
                      </p>
                    )}
                  </div>

                  {q.status !== "approved" && q.status !== "rejected" && (
                    <div className="flex flex-wrap gap-2 lg:max-w-md">
                      <InterviewScheduler
                        value={q.interview_date}
                        onSave={(interviewDate) =>
                          onReviewQualification(q.id, "interview", {
                            interview_date: interviewDate,
                            guarantor_confirmed: draft.guarantor_confirmed,
                            guarantor_note: draft.guarantor_note.trim() || null,
                          })
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onReviewQualification(q.id, "rejected", {
                            guarantor_confirmed: draft.guarantor_confirmed,
                            guarantor_note: draft.guarantor_note.trim() || null,
                          })
                        }
                        className="h-10 rounded-full border border-red-300 px-4 text-sm font-bold text-red-700 hover:bg-red-50"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onReviewQualification(q.id, "approved", {
                            guarantor_confirmed: draft.guarantor_confirmed,
                            guarantor_note: draft.guarantor_note.trim() || null,
                          })
                        }
                        className="inline-flex h-10 items-center gap-1 rounded-full bg-gold px-4 text-sm font-bold text-carbon hover:bg-gold-hover"
                      >
                        <IconCheck className="h-4 w-4" />
                        Setujui Leader
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "categories" && isAdmin && (
        <div className="rounded-3xl border border-olive/25 bg-surface p-6 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-evergreen">Manajemen Kategori</h3>
            <p className="mt-1 text-base text-olive">
              Kategori terurut alfabetis. Kategori yang masih dipakai kampanye tidak dapat dihapus.
            </p>
          </div>

          <form onSubmit={handleCategorySubmit} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Tambah kategori baru (mis: Lingkungan)"
              className="h-12 flex-1 rounded-full border border-olive/35 bg-canvas px-6 text-base focus:border-evergreen focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover"
            >
              <IconPlus className="h-4 w-4" />
              Tambah Kategori
            </button>
          </form>

          {catError && (
            <p
              role="alert"
              className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-bold text-red-800"
            >
              {catError}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const usageCount = campaigns.filter((c) => c.category_id === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-olive/25 bg-canvas p-4"
                >
                  <div>
                    <p className="text-base font-bold text-evergreen">{cat.name}</p>
                    <p className="text-xs text-olive">{usageCount} kampanye terkait</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCategoryRemove(cat)}
                    aria-label={`Hapus kategori ${cat.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-olive/30 text-carbon transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
