"use client";

import { useEffect, useState } from "react";
import { IconClose, IconShieldCheck } from "../../src/components/Icons";
import { GOODS_CATEGORY_LABELS } from "../../src/services/contracts";
import { formatRupiah } from "../../src/utils/format";
import { getCampaignTargetCap } from "../../src/utils/guards";

const ALLOWED_COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_COVER_SIZE = 5 * 1024 * 1024;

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
  const [targetAmount, setTargetAmount] = useState("2000000");
  const [description, setDescription] = useState("");
  const [leaderContact, setLeaderContact] = useState(viewer?.phone || "");
  const [groupLink, setGroupLink] = useState("");
  const [useMentor, setUseMentor] = useState(false);
  const [allowedGoods, setAllowedGoods] = useState(Object.keys(GOODS_CATEGORY_LABELS));
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [coverConfirmed, setCoverConfirmed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview("");
      setCoverConfirmed(false);
      return;
    }
    const objectUrl = URL.createObjectURL(coverFile);
    setCoverPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [coverFile]);

  if (!open) return null;

  const numericTarget = Number(targetAmount || 0);
  const viewerAge = typeof viewer?.age === "number" ? viewer.age : 16;
  const targetCap = getCampaignTargetCap(viewerAge);

  function validateCoverFile(file) {
    if (!file) return "Gambar cover kampanye wajib diunggah.";
    if (!ALLOWED_COVER_TYPES.includes(file.type)) {
      return "Format gambar cover harus JPG, JPEG, PNG, atau WEBP.";
    }
    if (file.size > MAX_COVER_SIZE) {
      return "Ukuran gambar cover maksimal 5MB.";
    }
    return "";
  }

  function handleCoverChange(e) {
    const file = e.target.files?.[0] || null;
    setSubmitError("");
    setCoverConfirmed(false);

    if (!file) {
      setCoverFile(null);
      return;
    }

    const coverErr = validateCoverFile(file);
    if (coverErr) {
      e.target.value = "";
      setCoverFile(null);
      setFieldErrors((prev) => ({ ...prev, coverImage: coverErr }));
      return;
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.coverImage;
      return next;
    });
    setCoverFile(file);
  }

  function handleConfirmCover() {
    const coverErr = validateCoverFile(coverFile);
    if (coverErr) {
      setCoverConfirmed(false);
      setFieldErrors((prev) => ({ ...prev, coverImage: coverErr }));
      return;
    }
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.coverImage;
      return next;
    });
    setCoverConfirmed(true);
  }

  function handleResetCover() {
    setCoverFile(null);
    setCoverConfirmed(false);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.coverImage;
      return next;
    });
  }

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
    if (!useMentor && numericTarget > targetCap)
      errs.targetAmount = `Target maksimal ${formatRupiah(targetCap)} untuk usia Anda. Aktifkan mode mentor untuk target lebih besar.`;
    if (description.trim().length < 10)
      errs.description = "Deskripsi minimal 10 karakter.";
    if (leaderContact.trim().length < 6)
      errs.leaderContact = "Kontak leader minimal 6 karakter.";
    if (allowedGoods.length === 0) errs.allowedGoods = "Pilih minimal satu kategori barang.";
    const coverErr = validateCoverFile(coverFile);
    if (coverErr) errs.coverImage = coverErr;
    else if (!coverConfirmed)
      errs.coverImage = "Klik Konfirmasi Gambar dulu sebelum mengirim.";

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
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("category_id", String(Number(categoryId)));
      formData.append("category_name", chosenCategory?.name || "Komunitas");
      formData.append("location", location.trim());
      formData.append("beneficiary_name", beneficiaryName.trim());
      formData.append("target_amount", String(Math.round(numericTarget)));
      formData.append("description", description.trim());
      formData.append("leader_contact", leaderContact.trim());
      formData.append("group_link", groupLink.trim() || "");
      formData.append("needs_mentoring", String(useMentor));
      formData.append("status", "pending_approval");
      formData.append("cover_image", coverFile);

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
        needs_mentoring: useMentor,
        status: "pending_approval",
        cover_image_file: coverFile,
        allowed_goods_categories:
          allowedGoods.length === Object.keys(GOODS_CATEGORY_LABELS).length ? null : allowedGoods,
        formData,
      });

      setTitle("");
      setLocation("");
      setBeneficiaryName("");
      setTargetAmount("2000000");
      setDescription("");
      setGroupLink("");
      setUseMentor(false);
      setAllowedGoods(Object.keys(GOODS_CATEGORY_LABELS));
      handleResetCover();
      onClose();
    } catch (err) {
      setCoverConfirmed(false);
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
            useMentor
              ? "border-evergreen/30 bg-cream"
              : "border-olive/25 bg-evergreen-soft"
          }`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-evergreen text-gold">
            <IconShieldCheck className="h-5 w-5" />
          </span>
          <div className="text-sm text-carbon">
            <p className="font-bold text-evergreen">
              {useMentor
                ? "Mode mentor aktif"
                : numericTarget > targetCap
                  ? "Melebihi batas target"
                  : "Dalam Batas Mandiri"}
            </p>
            <p className="mt-1">
              Usia Anda: <strong>{viewerAge} tahun</strong> · Batas target:{" "}
              <strong>{useMentor ? "Tanpa batas" : formatRupiah(targetCap)}</strong> ({viewerAge < 18 ? "<18" : "18+"}) · Target{" "}
              <strong>{formatRupiah(numericTarget)}</strong>.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-evergreen">Cover Kampanye</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleCoverChange}
                className="mt-2 block w-full rounded-2xl border border-olive/35 bg-canvas px-4 py-2.5 text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-evergreen file:px-4 file:py-2 file:text-xs file:font-bold file:text-gold hover:file:opacity-95 focus:border-evergreen focus:outline-none"
              />
              {coverPreview && (
                <div className="mt-3 rounded-2xl border border-olive/25 bg-canvas p-3">
                  <img
                    src={coverPreview}
                    alt="Preview cover kampanye"
                    className="h-48 w-full rounded-xl object-cover"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-carbon">
                    <span className="font-semibold">
                      {coverFile?.name} ({((coverFile?.size || 0) / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                    <span className={coverConfirmed ? "font-bold text-evergreen" : "font-semibold text-amber-800"}>
                      {coverConfirmed ? "Terkonfirmasi (siap upload)" : "Belum dikonfirmasi"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {!coverConfirmed ? (
                      <button
                        type="button"
                        onClick={handleConfirmCover}
                        className="rounded-xl bg-evergreen px-4 py-2 text-xs font-bold text-gold hover:opacity-95"
                      >
                        Konfirmasi Gambar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCoverConfirmed(false)}
                        className="rounded-xl border border-olive/35 px-4 py-2 text-xs font-bold text-carbon hover:bg-surface"
                      >
                        Ubah Konfirmasi
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleResetCover}
                      className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      Ganti Gambar
                    </button>
                  </div>
                </div>
              )}
              {fieldErrors.coverImage && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.coverImage}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-evergreen">Judul Kampanye</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Paket Buku Bacaan Taman Bacaan"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.title}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">Kategori</label>
              <div className="relative shrink-0">
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none appearance-none"
                  >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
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

            <div>
              <label className="block text-sm font-bold text-evergreen">Target Dana (IDR)</label>
              <input
                type="number"
                min="100000"
                step="50000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base font-bold tabular-num focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.targetAmount && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.targetAmount}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">Lokasi</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Bandung Selatan"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.location && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.location}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">Penerima Manfaat</label>
              <input
                type="text"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                placeholder="Contoh: Sanggar Harapan RW 02"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.beneficiaryName && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.beneficiaryName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">Kontak Leader</label>
              <input
                type="text"
                value={leaderContact}
                onChange={(e) => setLeaderContact(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.leaderContact && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.leaderContact}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">Link Grup WhatsApp</label>
              <input
                type="url"
                value={groupLink}
                onChange={(e) => setGroupLink(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2.5 sm:col-span-2">
              <input
                type="checkbox"
                className="mt-1"
                checked={useMentor}
                autoComplete="off"
                onChange={(e) => setUseMentor(e.target.checked)}
              />
              <span className="text-sm text-carbon">
                <span className="block font-bold text-evergreen">Aktifkan mode mentor</span>
                Tim AksiMudah menyertakan mentor untuk memantau dan membantu penyaluran. Dana
                kampanye dipegang tim AksiMudah, dan target boleh melebihi batas usia.
              </span>
            </label>

            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-bold text-evergreen">Donasi barang yang diterima</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {Object.entries(GOODS_CATEGORY_LABELS).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2.5 text-sm text-carbon">
                    <input
                      type="checkbox"
                      checked={allowedGoods.includes(key)}
                      onChange={(e) =>
                        setAllowedGoods((prev) =>
                          e.target.checked ? [...prev, key] : prev.filter((k) => k !== key)
                        )
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
              {fieldErrors.allowedGoods && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.allowedGoods}</p>
              )}
            </fieldset>

            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-evergreen">Deskripsi Kampanye</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan kebutuhan, rencana distribusi, dan jadwal penyaluran..."
                className="mt-2 w-full rounded-2xl border border-olive/35 bg-canvas p-4 text-base focus:border-evergreen focus:outline-none"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors.description}</p>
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
              disabled={submitting || !coverConfirmed}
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
