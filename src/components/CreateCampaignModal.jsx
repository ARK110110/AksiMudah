"use client";

import { useState } from "react";
import { IconClose, IconShieldCheck } from "../../src/components/Icons";
import { formatRupiah } from "../../src/utils/format";
import { computeNeedsMentoring } from "../../src/utils/guards";

export default function CreateCampaignModal({
  open,
  onClose,
  viewer,
  categories,
  onCreateCampaign,
}) {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(
    categories?.[0]?.id ? String(categories[0].id) : "1"
  );
  const [location, setLocation] = useState("");
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [targetAmount, setTargetAmount] = useState("2500000");
  const [description, setDescription] = useState("");
  const [leaderContact, setLeaderContact] = useState(viewer?.phone || "");
  const [groupLink, setGroupLink] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const numericTarget = Number(targetAmount || 0);
  const viewerAge = typeof viewer?.age === "number" ? viewer.age : 16;
  const needsMentoring = computeNeedsMentoring(viewerAge, numericTarget);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    const errs = {};
    if (title.trim().length < 5) errs.title = "Judul kampanye minimal 5 karakter.";
    if (location.trim().length < 2) errs.location = "Lokasi minimal 2 karakter.";
    if (beneficiaryName.trim().length < 2)
      errs.beneficiaryName = "Nama penerima manfaat minimal 2 karakter.";
    if (!numericTarget || numericTarget < 100000)
      errs.targetAmount = "Target minimal Rp 100.000.";
    if (description.trim().length < 10)
      errs.description = "Deskripsi minimal 10 karakter.";
    if (leaderContact.trim().length < 6)
      errs.leaderContact = "Kontak leader minimal 6 karakter.";

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const chosenCategory = categories.find(
        (c) => String(c.id) === String(categoryId)
      );
      await onCreateCampaign({
        title: title.trim(),
        category_id: Number(categoryId),
        category_name: chosenCategory?.name || "Komunitas",
        location: location.trim(),
        beneficiary_name: beneficiaryName.trim(),
        target_amount: Math.round(numericTarget),
        description: description.trim(),
        leader_contact: leaderContact.trim(),
        group_link: groupLink.trim() || null,
        needs_mentoring: needsMentoring,
        status: "pending_approval",
      });

      setTitle("");
      setLocation("");
      setBeneficiaryName("");
      setTargetAmount("2500000");
      setDescription("");
      setGroupLink("");
      onClose();
    } catch (err) {
      setSubmitError(err?.message || "Gagal mengajukan kampanye.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Buat kampanye baru"
    >
      <button
        type="button"
        aria-label="Tutup modal"
        onClick={onClose}
        className="fixed inset-0 bg-carbon/60 backdrop-blur-[2px]"
      />
      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-olive/30 bg-surface p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-evergreen">
              Ajukan Kampanye Komunitas
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-olive/25 hover:bg-canvas"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        <div
          className={`mt-6 flex items-start gap-4 rounded-2xl border p-4 ${
            needsMentoring
              ? "border-evergreen/30 bg-cream"
              : "border-olive/25 bg-evergreen-soft"
          }`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-evergreen text-gold">
            <IconShieldCheck className="h-5 w-5" />
          </span>
          <div className="text-sm text-carbon">
            <p className="font-bold text-evergreen">
              {needsMentoring ? "Wajib Pendamping Mentor" : "Mandiri"}
            </p>
            <p className="mt-1">
              Usia Anda: <strong>{viewerAge} tahun</strong> · Target{" "}
              <strong>{formatRupiah(numericTarget)}</strong>.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-evergreen">
                Judul Kampanye
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Paket Buku Bacaan Taman Bacaan"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">
                Kategori
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">
                Target Dana (IDR)
              </label>
              <input
                type="number"
                min="100000"
                step="50000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base font-bold tabular-num focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.targetAmount && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.targetAmount}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">
                Lokasi
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Bandung Selatan"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.location && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.location}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">
                Penerima Manfaat
              </label>
              <input
                type="text"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                placeholder="Contoh: Sanggar Harapan RW 02"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.beneficiaryName && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.beneficiaryName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">
                Kontak Leader
              </label>
              <input
                type="text"
                value={leaderContact}
                onChange={(e) => setLeaderContact(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.leaderContact && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.leaderContact}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">
                Link Grup WhatsApp
              </label>
              <input
                type="url"
                value={groupLink}
                onChange={(e) => setGroupLink(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-evergreen">
                Deskripsi Kampanye
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan kebutuhan, rencana distribusi, dan jadwal penyaluran..."
                className="mt-2 w-full rounded-2xl border border-olive/35 bg-canvas p-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.description}
                </p>
              )}
            </div>
          </div>

          {submitError && (
            <p className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {submitError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-olive/15 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="h-12 rounded-full border border-olive/35 px-6 text-base font-semibold text-carbon hover:bg-canvas"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-12 rounded-full bg-gold px-8 text-base font-bold text-carbon transition hover:bg-gold-hover disabled:opacity-60"
            >
              {submitting ? "Mengirim..." : "Kirim untuk Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
