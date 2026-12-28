"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  IconArrowRight,
  IconCheck,
  IconClose,
  IconHeart,
  IconMapPin,
  IconWallet,
} from "../../src/components/Icons";
import {
  CONTRIBUTION_TYPES,
  CONTRIBUTION_TYPE_LABELS,
  GOODS_CATEGORY_LABELS,
  getAllowedGoods,
} from "../../src/services/contracts";
import { calcProgressPercent, formatRupiah } from "../../src/utils/format";
import { REVERSED_PAYMENT_LABELS } from "../../src/utils/guards";

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000];

export default function FastDonateWizard({
  open,
  campaigns = [],
  initialCampaign = null,
  viewer,
  onClose,
  onSubmitContribution,
  onSyncPayment,
}) {
  const activeCampaigns = campaigns.filter((c) => c.status === "active");
  const startingId = initialCampaign?.id ?? activeCampaigns[0]?.id ?? null;

  const [step, setStep] = useState(initialCampaign ? 2 : 1);
  const [selectedId, setSelectedId] = useState(startingId);
  const [mode, setMode] = useState("money");
  const [amount, setAmount] = useState("50000");
  const [nonCashType, setNonCashType] = useState(CONTRIBUTION_TYPES.GOODS);
  const [notes, setNotes] = useState("");
  const [goodsCategory, setGoodsCategory] = useState("");
  const [donorName, setDonorName] = useState(
    viewer?.role !== "guest" ? viewer?.full_name || "" : ""
  );
  const [donorEmail, setDonorEmail] = useState(
    viewer?.role !== "guest" ? viewer?.email || "" : ""
  );
  const [donorPhone, setDonorPhone] = useState(
    viewer?.role !== "guest" ? viewer?.phone || "" : ""
  );
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [syncMessage, setSyncMessage] = useState("");
  const checkRef = useRef(null);
  const checkingRef = useRef(false);

  const awaitingPayment = Boolean(
    open && receipt?.snapUrl && receipt?.contributionId && receipt.paymentState === "waiting"
  );

  useEffect(() => {
    if (!awaitingPayment) return;
    let attempts = 0;
    const run = () => checkRef.current?.();
    const timer = setInterval(() => {
      attempts += 1;
      if (attempts > 120) {
        clearInterval(timer);
        setSyncMessage("Pengecekan otomatis berhenti. Tekan Cek Status Pembayaran.");
        return;
      }
      run();
    }, 5000);
    window.addEventListener("focus", run);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", run);
    };
  }, [awaitingPayment]);

  if (!open) return null;

  const campaign =
    activeCampaigns.find((c) => c.id === selectedId) ||
    initialCampaign ||
    activeCampaigns[0] ||
    null;

  const allowedGoods = getAllowedGoods(campaign?.allowed_goods_categories);
  const pickedGoods = allowedGoods.includes(goodsCategory) ? goodsCategory : allowedGoods[0];

  function resetAndClose() {
    setError("");
    setReceipt(null);
    setSyncMessage("");
    onClose();
  }

  function handleNextFromStep1() {
    if (!campaign) {
      setError("Pilih salah satu kampanye aktif terlebih dahulu.");
      return;
    }
    setError("");
    setStep(2);
  }

  function handleNextFromStep2() {
    setError("");
    if (mode === "money") {
      const numeric = Number(amount);
      if (!numeric || numeric < 1000) {
        setError("Nominal donasi minimal Rp 1.000.");
        return;
      }
      setStep(3);
      return;
    }
    if (!notes.trim()) {
      setError("Tuliskan deskripsi barang, keahlian, atau tenaga yang ingin diberikan.");
      return;
    }
    setStep(3);
  }

  async function handleConfirm() {
    if (!campaign) return;
    setError("");

    const name = donorName.trim();
    if (!isAnonymous && name.length === 1) {
      setError("Nama donatur minimal 2 karakter.");
      return;
    }
    if (donorPhone.trim().length > 20) {
      setError("Nomor HP maksimal 20 karakter.");
      return;
    }
    setSubmitting(true);

    try {
      const numeric = Math.round(Number(amount || 0));

      if (mode === "money") {
        const res = await onSubmitContribution({
          mode: "money",
          campaignId: campaign.id,
          amount: numeric,
          donorName: isAnonymous ? "Anonim" : donorName.trim() || viewer?.full_name || "Donatur",
          donorEmail: donorEmail.trim() || viewer?.email || "",
          donorPhone: donorPhone.trim() || null,
          isAnonymous,
          notes: notes.trim() || "Donasi melalui Donasi Cepat",
          payment_status: "pending",
        });
        const contrib = res?.contribution;
        const snap = res?.snap;
        setReceipt({
          contributionId: contrib?.id || null,
          refId:
            contrib?.midtrans_order_id ||
            `AKM-${campaign.id}-${String(Date.now()).slice(-4)}`,
          campaignTitle: campaign.title,
          label: formatRupiah(numeric),
          statusText: contrib?.payment_status || "Menunggu pembayaran",
          snapUrl: snap?.redirect_url || null,
          campaignId: campaign.id,
          paymentState: "waiting",
        });
      } else {
        const res = await onSubmitContribution({
          mode: "non_cash",
          campaignId: campaign.id,
          type: nonCashType,
          goodsCategory: nonCashType === CONTRIBUTION_TYPES.GOODS ? pickedGoods : undefined,
          amount: 1,
          donorName: isAnonymous ? "Anonim" : donorName.trim() || viewer?.full_name || "Relawan",
          donorPhone: donorPhone.trim() || null,
          isAnonymous,
          notes: notes.trim(),
          status: "pledged",
        });
        const contrib = res?.contribution;
        setReceipt({
          contributionId: contrib?.id || null,
          refId: `AKM-${campaign.id}-${contrib?.id || String(Date.now()).slice(-4)}`,
          campaignTitle: campaign.title,
          label: `${CONTRIBUTION_TYPE_LABELS[nonCashType]} — ${notes.trim()}`,
          statusText: contrib?.status || "Tercatat sebagai rencana kontribusi",
          snapUrl: null,
          contact: nonCashType === CONTRIBUTION_TYPES.GOODS ? res?.contact : null,
        });
      }
      setStep(4);
    } catch (err) {
      const details = Object.entries(err?.fieldErrors || {})
        .map(([field, messages]) => `${field}: ${[].concat(messages).join(", ")}`)
        .join("; ");
      setError(
        (details ? `${err.message} (${details})` : err?.message) ||
          "Gagal mengirim kontribusi. Pastikan Anda sudah masuk dan terdaftar sebagai anggota tim yang disetujui."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSyncStatus(manual = false) {
    if (!receipt?.contributionId || !onSyncPayment || checkingRef.current) return;
    checkingRef.current = true;
    if (manual) {
      setSyncing(true);
      setSyncMessage("");
    }
    try {
      const updated = await onSyncPayment(receipt.contributionId, receipt.campaignId);
      const failed = ["expire", "cancel", "deny", "failure"].includes(updated?.payment_status);
      const reversed = REVERSED_PAYMENT_LABELS[updated?.payment_status];
      if (updated?.status === "verified") {
        setSyncMessage("");
        setReceipt((prev) => prev && { ...prev, paymentState: "paid", statusText: "Lunas" });
      } else if (failed || reversed) {
        setSyncMessage("");
        setReceipt(
          (prev) =>
            prev && { ...prev, paymentState: "failed", statusText: reversed || "Gagal atau kedaluwarsa" }
        );
      } else {
        const time = new Date().toLocaleTimeString("id-ID");
        setSyncMessage(`Dicek pukul ${time}: pembayaran belum terkonfirmasi.`);
      }
    } catch (err) {
      setSyncMessage(
        `Gagal mengecek status: ${err?.message || "tidak diketahui"}${err?.status ? ` (${err.status})` : ""}`
      );
    } finally {
      checkingRef.current = false;
      if (manual) setSyncing(false);
    }
  }

  checkRef.current = handleSyncStatus;

  const stepsMeta = [
    { num: 1, label: "Pilih Kampanye" },
    { num: 2, label: "Jenis & Nominal" },
    { num: 3, label: "Konfirmasi" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Proses donasi cepat"
    >
      <button
        type="button"
        aria-label="Tutup donasi cepat"
        onClick={resetAndClose}
        className="fixed inset-0 bg-carbon/60 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-olive/25 bg-surface p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-evergreen">
              {step !== 4
                ? "Donasi Cepat"
                : receipt?.paymentState === "waiting" && receipt.snapUrl
                  ? "Selesaikan Pembayaran"
                  : receipt?.paymentState === "failed"
                    ? "Pembayaran Tidak Berhasil"
                    : "Terima kasih atas kebaikanmu!"}
            </h2>
            {step < 4 && (
              <p className="mt-1 text-base text-olive">
                Langkah {step} dari 3 — selesai dalam hitungan detik.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-olive/25 text-carbon hover:bg-canvas"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        {step < 4 && (
          <div className="mt-6 grid grid-cols-3 gap-2">
            {stepsMeta.map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  disabled={!done && !active}
                  onClick={() => done && setStep(s.num)}
                  className={`flex items-center gap-2 rounded-2xl border p-3 text-left transition ${
                    active
                      ? "border-evergreen bg-evergreen text-surface"
                      : done
                        ? "border-evergreen/30 bg-evergreen-soft text-evergreen"
                        : "border-olive/20 bg-canvas text-olive"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      active
                        ? "bg-gold text-carbon"
                        : done
                          ? "bg-evergreen text-surface"
                          : "bg-surface text-olive"
                    }`}
                  >
                    {done ? <IconCheck className="h-3.5 w-3.5" /> : s.num}
                  </span>
                  <span className="truncate text-xs font-bold sm:text-sm">{s.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {step === 1 && (
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              {activeCampaigns.map((c) => {
                const picked = campaign?.id === c.id;
                const pct = calcProgressPercent(
                  c.live_collected_amount ?? c.collected_amount,
                  c.target_amount
                );
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition ${
                      picked
                        ? "border-evergreen bg-cream/70 shadow-sm"
                        : "border-olive/20 bg-canvas hover:border-evergreen/40"
                    }`}
                  >
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-cream">
                      <Image
                        src={c.cover_image || "/images/hero-donation.jpg"}
                        alt={c.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-bold text-evergreen">{c.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-olive">
                        <IconMapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {c.location} · {pct}% terkumpul
                        </span>
                      </p>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        picked
                          ? "border-evergreen bg-evergreen text-gold"
                          : "border-olive/40 bg-surface"
                      }`}
                    >
                      {picked && <IconCheck className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-olive/15 pt-6">
              <button
                type="button"
                onClick={resetAndClose}
                className="h-12 rounded-full border border-olive/35 px-6 text-base font-semibold text-carbon hover:bg-canvas"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleNextFromStep1}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-8 text-base font-bold text-carbon hover:bg-gold-hover"
              >
                <span>Lanjut</span>
                <IconArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && campaign && (
          <div className="mt-6 space-y-6">
            <div className="flex items-center gap-4 rounded-2xl bg-canvas p-4">
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                <Image
                  src={campaign.cover_image || "/images/hero-donation.jpg"}
                  alt={campaign.title}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-olive">Kampanye dipilih</p>
                <p className="truncate text-base font-bold text-evergreen">{campaign.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="shrink-0 text-sm font-bold text-evergreen underline decoration-gold decoration-2"
              >
                Ubah
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-canvas p-2">
              <button
                type="button"
                onClick={() => {
                  setMode("money");
                  setError("");
                }}
                className={`flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
                  mode === "money" ? "bg-evergreen text-surface shadow-sm" : "text-carbon hover:bg-cream"
                }`}
              >
                <IconWallet className="h-4 w-4" />
                <span>Uang</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!viewer || viewer.role === "guest") {
                    setError("Login diperlukan untuk mendonasikan barang, keahlian, atau tenaga.");
                    return;
                  }
                  setMode("non_cash");
                  setError("");
                }}
                className={`flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${
                  mode === "non_cash"
                    ? "bg-evergreen text-surface shadow-sm"
                    : "text-carbon hover:bg-cream"
                }`}
              >
                <IconHeart className="h-4 w-4" />
                <span>Barang / Tenaga</span>
              </button>
            </div>

            {mode === "money" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PRESET_AMOUNTS.map((preset) => {
                    const active = Number(amount) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(String(preset))}
                        className={`h-12 rounded-xl border text-sm font-bold tabular-num transition ${
                          active
                            ? "border-evergreen bg-evergreen text-surface"
                            : "border-olive/30 bg-canvas text-carbon hover:bg-cream"
                        }`}
                      >
                        {formatRupiah(preset)}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="fast-donate-amount" className="block text-sm font-bold text-evergreen">
                    Nominal Lain (Rp)
                  </label>
                  <input
                    id="fast-donate-amount"
                    type="number"
                    min="1000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base font-bold text-carbon tabular-num focus:border-evergreen focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="fast-donate-note" className="block text-sm font-bold text-evergreen">
                    Pesan Dukungan (Opsional)
                  </label>
                  <input
                    id="fast-donate-note"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Semoga bermanfaat!"
                    className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base text-carbon focus:border-evergreen focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="rounded-2xl border border-olive/25 bg-cream px-4 py-3 text-xs font-medium text-evergreen">
                  Kontribusi barang, keahlian, atau tenaga hanya tersedia setelah pengajuan bergabung tim Anda disetujui leader kampanye.
                </p>
                <div>
                  <label htmlFor="fast-noncash-type" className="block text-sm font-bold text-evergreen">
                    Jenis Bantuan
                  </label>
                  <div className="relative shrink-0">
                    <select
                      id="fast-noncash-type"
                      value={nonCashType}
                      onChange={(e) => setNonCashType(e.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base text-carbon focus:border-evergreen focus:outline-none appearance-none"
                      >
                      <option value={CONTRIBUTION_TYPES.GOODS}>Barang</option>
                      <option value={CONTRIBUTION_TYPES.SKILL}>Keahlian</option>
                      <option value={CONTRIBUTION_TYPES.LABOR}>Tenaga</option>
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

                {nonCashType === CONTRIBUTION_TYPES.GOODS && (
                  <div>
                    <label htmlFor="fast-goods-category" className="block text-sm font-bold text-evergreen">
                      Kategori Barang
                    </label>
                    <div className="relative shrink-0">
                      <select
                        id="fast-goods-category"
                        value={pickedGoods}
                        onChange={(e) => setGoodsCategory(e.target.value)}
                        className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base text-carbon focus:border-evergreen focus:outline-none appearance-none"
                        >
                        {allowedGoods.map((key) => (
                          <option key={key} value={key}>
                            {GOODS_CATEGORY_LABELS[key]}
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
                )}

                <div>
                  <label htmlFor="fast-noncash-notes" className="block text-sm font-bold text-evergreen">
                    Rincian Bantuan
                  </label>
                  <textarea
                    id="fast-noncash-notes"
                    maxLength={1000}
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: 10 paket buku tulis dan alat tulis."
                    className="mt-2 w-full rounded-2xl border border-olive/35 bg-canvas p-4 text-base text-carbon focus:border-evergreen focus:outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <div className="flex justify-between gap-2 border-t border-olive/15 pt-6">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="h-12 rounded-full border border-olive/35 px-6 text-base font-semibold text-carbon hover:bg-canvas"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleNextFromStep2}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-8 text-base font-bold text-carbon hover:bg-gold-hover"
              >
                <span>Lanjut</span>
                <IconArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && campaign && (
          <div className="mt-6 space-y-6">
            <div className="space-y-4 rounded-2xl border border-olive/25 bg-cream/60 p-6">
              <div className="flex justify-between gap-4 border-b border-olive/20 pb-3">
                <span className="text-sm text-olive">Kampanye</span>
                <span className="text-right text-base font-bold text-evergreen">{campaign.title}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-olive/20 pb-3">
                <span className="text-sm text-olive">Jenis</span>
                <span className="text-base font-bold text-carbon">
                  {mode === "money" ? "Donasi Uang" : CONTRIBUTION_TYPE_LABELS[nonCashType]}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-sm text-olive">{mode === "money" ? "Nominal" : "Rincian"}</span>
                <span className="text-right text-xl font-extrabold text-evergreen tabular-num">
                  {mode === "money" ? formatRupiah(amount) : notes}
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fast-donor-name" className="block text-sm font-bold text-evergreen">
                  Nama Donatur (Opsional)
                </label>
                <input
                  id="fast-donor-name"
                  maxLength={120}
                  type="text"
                  disabled={isAnonymous}
                  value={isAnonymous ? "Anonim" : donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Tulis nama Anda"
                  className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base text-carbon disabled:opacity-60 focus:border-evergreen focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="fast-donor-phone" className="block text-sm font-bold text-evergreen">
                  No. HP / WhatsApp (Opsional)
                </label>
                <input
                  id="fast-donor-phone"
                  maxLength={20}
                  type="tel"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base text-carbon focus:border-evergreen focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm font-semibold text-carbon">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              Sembunyikan nama saya (tampilkan sebagai Anonim)
            </label>

            {(!viewer || viewer.role === "guest") && mode === "money" && (
              <div>
                <label htmlFor="fast-donor-email" className="block text-sm font-bold text-evergreen">
                  Email Donatur (Wajib untuk donasi tanpa login)
                </label>
                <input
                  id="fast-donor-email"
                  type="email"
                  required
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  placeholder="john@gmail.com"
                  className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base text-carbon focus:border-evergreen focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <div className="flex justify-between gap-2 border-t border-olive/15 pt-6">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="h-12 rounded-full border border-olive/35 px-6 text-base font-semibold text-carbon hover:bg-canvas"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirm}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-8 text-base font-bold text-carbon hover:bg-gold-hover disabled:opacity-60"
              >
                <IconHeart className="h-4 w-4" />
                <span>
                  {submitting
                    ? "Memproses..."
                    : mode === "money"
                      ? "Bayar Sekarang"
                      : "Kirim Bantuan"}
                </span>
              </button>
            </div>
          </div>
        )}

        {step === 4 && receipt && (
          <div className="mt-6 space-y-6 text-center">
            {receipt.snapUrl && receipt.paymentState === "waiting" ? (
              <div role="status" className="rounded-2xl border border-gold bg-cream p-4">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-evergreen/20 border-t-evergreen" />
                <p className="mt-3 text-base font-bold text-evergreen">Menunggu pembayaran</p>
                <p className="mt-1 text-sm text-carbon">
                  Tekan Bayar via Midtrans, selesaikan pembayaran, lalu kembali ke halaman ini.
                  Status akan berubah otomatis. Jangan tutup jendela ini.
                </p>
              </div>
            ) : receipt.paymentState === "failed" ? null : (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-evergreen text-gold">
                <IconCheck className="h-8 w-8" />
              </div>
            )}
            {receipt.paymentState === "paid" && (
              <p role="status" className="text-base font-bold text-evergreen">
                Pembayaran diterima. Donasi Anda sudah masuk ke total kampanye.
              </p>
            )}
            <div className="space-y-2 rounded-2xl bg-canvas p-6 text-left">
              <p className="text-sm text-olive">Nomor Referensi</p>
              <p className="text-lg font-extrabold text-evergreen tabular-num">{receipt.refId}</p>
              <p className="pt-2 text-sm text-olive">Kampanye</p>
              <p className="text-base font-bold text-carbon">{receipt.campaignTitle}</p>
              <p className="pt-2 text-sm text-olive">Kontribusi</p>
              <p className="text-base font-bold text-evergreen">{receipt.label}</p>
              <p className="pt-2 text-sm font-semibold text-olive">Status: {receipt.statusText}</p>
            </div>
            {receipt.contact && (
              <div className="rounded-2xl border border-gold bg-cream p-4 text-left text-sm text-evergreen">
                <p className="font-bold">Silakan konfirmasi ulang ke leader atau grup koordinasi.</p>
                <p className="mt-1 text-carbon">
                  Sebutkan nomor referensi di atas dan sepakati cara pengiriman barang.
                </p>
                <p className="mt-2">
                  Kontak leader: <strong>{receipt.contact.leader_contact}</strong>
                </p>
                {receipt.contact.group_link && (
                  <a
                    href={receipt.contact.group_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block break-all font-bold underline decoration-gold decoration-2"
                  >
                    Buka grup koordinasi
                  </a>
                )}
              </div>
            )}
            <div aria-live="polite" className="text-sm font-semibold text-olive">
              {syncMessage && <p>{syncMessage}</p>}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {receipt.snapUrl && receipt.paymentState === "waiting" && (
                <a
                  href={receipt.snapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover"
                >
                  Bayar via Midtrans
                </a>
              )}
              {receipt.contributionId && onSyncPayment && receipt.snapUrl && receipt.paymentState === "waiting" && (
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => handleSyncStatus(true)}
                  className="h-12 rounded-full border border-evergreen/30 bg-surface px-6 text-sm font-bold text-evergreen hover:bg-cream disabled:opacity-60"
                >
                  {syncing ? "Menyinkronkan..." : "Cek Status Pembayaran"}
                </button>
              )}
              <button
                type="button"
                onClick={resetAndClose}
                className="h-12 w-full rounded-full bg-evergreen px-8 text-base font-bold text-surface hover:bg-evergreen-deep sm:w-auto"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
