"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StateSwitcherBar } from "@/components/StateSwitcherBar";
import { ErrorRetryBanner, ForbiddenCard } from "@/components/StateBanners";
import { ContributionPanel } from "@/components/ContributionPanel";
import { WhatsAppGroupCard } from "@/components/WhatsAppGroupCard";
import { Icon } from "@/components/Icon";
import {
  MOCK_CAMPAIGNS,
  MOCK_CONTRIBUTIONS,
  MOCK_PROOFS,
} from "@/data/mockCampaigns";
import { calcVerifiedPercent, formatRupiah, getProgressWidthClass } from "@/lib/formatters";
import { memberService, proofService } from "@/services/endpoints";

export default function CampaignDetailPage() {
  const params = useParams();
  const id = Number(params?.id || 1);
  const campaign = MOCK_CAMPAIGNS.find((c) => c.id === id) || MOCK_CAMPAIGNS[0];

  const [uiState, setUiState] = useState("normal");
  const [donationPlan, setDonationPlan] = useState("");
  const [joinStatus, setJoinStatus] = useState(null);
  const [caption, setCaption] = useState("");
  const [proofStatus, setProofStatus] = useState(null);
  const joinInputRef = useRef(null);

  const percent = calcVerifiedPercent(campaign.collected_amount, campaign.target_amount);
  const widthClass = getProgressWidthClass(percent);

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    setJoinStatus(null);
    try {
      await memberService.requestJoin(campaign.id, { donation_plan: donationPlan });
      setJoinStatus({ type: "success", text: "Permintaan gabung tim terkirim (requested)." });
      setDonationPlan("");
    } catch (err) {
      setJoinStatus({
        type: "error",
        text: err.message || "Gagal mengajukan gabung tim (pastikan sudah login).",
      });
    }
  };

  const handleProofUpload = async (e) => {
    e.preventDefault();
    setProofStatus(null);
    const formData = new FormData(e.currentTarget);
    if (!formData.get("image")?.name) {
      setProofStatus({ type: "error", text: "Pilih file gambar JPG/PNG/WEBP (maks 5 MB)." });
      return;
    }
    try {
      await proofService.upload(campaign.id, formData);
      setProofStatus({ type: "success", text: "Bukti penyaluran berhasil diunggah." });
      setCaption("");
    } catch (err) {
      setProofStatus({
        type: "error",
        text: err.message || "Gagal mengunggah bukti (butuh role anggota approved / leader).",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <StateSwitcherBar uiState={uiState} onChange={setUiState} />
      <Navbar variant="public" />

      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
          <div className="flex items-center gap-2 font-label text-xs font-semibold text-on-surface-secondary">
            <Link href="/campaigns" className="inline-flex items-center gap-1 hover:text-primary">
              <Icon name="arrow_back" className="text-sm" />
              <span>Kembali ke Kampanye Aktif</span>
            </Link>
          </div>

          {uiState === "error" && (
            <ErrorRetryBanner
              title="Gagal memuat detail kampanye"
              message="Data kontribusi atau bukti penyaluran tidak dapat diambil. Silakan coba lagi."
              onRetry={() => setUiState("normal")}
            />
          )}

          {uiState === "forbidden" && (
            <ForbiddenCard
              title="Akses Dibatasi (403)"
              message="Kampanye ini belum berstatus aktif atau Anda tidak memiliki hak akses untuk mengunggah bukti penyaluran pada kampanye ini."
              actionLabel="Kembali ke Detail Kampanye"
              onAction={() => setUiState("normal")}
            />
          )}

          {uiState === "skeleton" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse" aria-busy="true">
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="w-full h-80 rounded-2xl bg-outline" />
                <div className="w-3/4 h-8 rounded bg-outline" />
                <div className="w-full h-48 rounded-2xl bg-outline" />
              </div>
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="w-full h-64 rounded-2xl bg-outline" />
                <div className="w-full h-64 rounded-2xl bg-outline" />
              </div>
            </div>
          )}

          {uiState !== "forbidden" && uiState !== "skeleton" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 flex flex-col gap-8">
                <section className="rounded-2xl bg-surface-elevated border border-outline overflow-hidden">
                  <img
                    src={campaign.image_url}
                    alt={campaign.title}
                    className="w-full h-72 object-cover"
                  />
                  <div className="p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 rounded-full bg-surface-card border border-outline font-label text-xs font-semibold text-on-surface-card">
                          {campaign.category_name}
                        </span>
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-label text-xs font-semibold">
                          <Icon name="check_circle" className="text-xs" />
                          Kampanye Aktif
                        </span>
                      </div>
                      {Boolean(campaign.needs_mentoring) && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-warning text-on-warning font-label text-xs font-semibold">
                          <Icon name="info" className="text-xs" />
                          Butuh Pendampingan
                        </span>
                      )}
                    </div>
                    <h1 className="font-headline text-3xl font-bold text-on-surface">
                      {campaign.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 font-body text-sm text-on-surface-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="school" className="text-sm" />
                        Penerima: {campaign.beneficiary_name}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="location_on" className="text-sm" />
                        {campaign.location}
                      </span>
                    </div>
                    <p className="font-body text-base text-on-surface-secondary">
                      {campaign.description}
                    </p>

                    <div className="rounded-xl bg-surface-card border border-outline p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-xs font-semibold text-on-surface-card">
                          Dana Terverifikasi (Hanya Kontribusi Uang)
                        </span>
                        <span className="font-mono text-xs text-primary tabular-nums">
                          {percent}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-surface-elevated border border-outline overflow-hidden">
                        <div className={`h-full bg-primary rounded-full ${widthClass}`} />
                      </div>
                      <p className="font-mono text-xs text-on-surface-card tabular-nums">
                        {formatRupiah(campaign.collected_amount)} terkumpul dari target{" "}
                        {formatRupiah(campaign.target_amount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="font-label text-xs font-semibold text-on-surface-secondary mr-1">
                        Kontribusi Non-Uang Terverifikasi:
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive text-on-olive font-label text-xs font-semibold">
                        <Icon name="inventory_2" className="text-xs" />
                        {campaign.non_monetary_summary.goods}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage text-on-sage font-label text-xs font-semibold">
                        <Icon name="handyman" className="text-xs" />
                        {campaign.non_monetary_summary.skill}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage text-on-sage font-label text-xs font-semibold">
                        <Icon name="groups" className="text-xs" />
                        {campaign.non_monetary_summary.labor}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl bg-surface-elevated border border-outline p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-2xl font-semibold text-on-surface">
                      Kontribusi Terverifikasi (Publik)
                    </h2>
                    <span className="font-label text-xs font-semibold text-on-surface-muted tabular-nums">
                      {uiState === "empty" ? "0 entri" : `${MOCK_CONTRIBUTIONS.length} entri terbaru`}
                    </span>
                  </div>

                  {uiState === "empty" ? (
                    <div className="rounded-xl bg-surface border border-outline p-6 text-center flex flex-col items-center gap-2">
                      <Icon name="receipt_long" className="text-on-surface-muted text-2xl" />
                      <p className="font-label text-sm font-semibold text-on-surface">
                        Belum ada kontribusi terverifikasi
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col divide-y divide-outline">
                      {MOCK_CONTRIBUTIONS.map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex flex-col gap-0.5">
                            <p className="font-label text-sm font-semibold text-on-surface">
                              {item.donor_name}
                            </p>
                            <p className="font-mono text-xs text-on-surface-secondary tabular-nums">
                              {item.type === "money"
                                ? `${formatRupiah(item.amount)} · ${item.description}`
                                : item.description}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-label text-xs font-semibold">
                            <Icon name="verified" className="text-xs" />
                            Terverifikasi Leader
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl bg-surface-elevated border border-outline p-6 flex flex-col gap-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-2xl font-semibold text-on-surface">
                      Galeri Bukti Penyaluran
                    </h2>
                    <span className="font-label text-xs font-semibold text-on-surface-muted">
                      {uiState === "empty" ? "0 dokumentasi" : `${MOCK_PROOFS.length} dokumentasi`}
                    </span>
                  </div>

                  {uiState === "empty" ? (
                    <div className="rounded-xl bg-surface border border-outline p-6 text-center flex flex-col items-center gap-2">
                      <Icon name="photo_library" className="text-on-surface-muted text-2xl" />
                      <p className="font-label text-sm font-semibold text-on-surface">
                        Belum ada bukti penyaluran diunggah
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {MOCK_PROOFS.map((proof) => (
                        <article
                          key={proof.id}
                          className="rounded-xl bg-surface border border-outline overflow-hidden flex flex-col"
                        >
                          <img
                            src={proof.image_url}
                            alt={proof.caption}
                            className="w-full h-40 object-cover"
                          />
                          <div className="p-4 flex flex-col gap-2">
                            <span
                              className={`inline-flex items-center gap-1 self-start px-2.5 py-1 rounded-full font-label text-xs font-semibold ${
                                proof.verified_by_leader
                                  ? "bg-primary/10 border border-primary/20 text-primary"
                                  : "bg-warning text-on-warning"
                              }`}
                            >
                              <Icon
                                name={proof.verified_by_leader ? "verified" : "schedule"}
                                className="text-xs"
                              />
                              {proof.verified_by_leader
                                ? "Terverifikasi Leader"
                                : "Menunggu Verifikasi"}
                            </span>
                            <p className="font-body text-sm text-on-surface">{proof.caption}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={handleProofUpload}
                    className="rounded-xl bg-surface border border-dashed border-outline p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-full bg-surface-card border border-outline flex items-center justify-center text-primary">
                        <Icon name="cloud_upload" className="text-lg" />
                      </span>
                      <div>
                        <p className="font-label text-sm font-semibold text-on-surface">
                          Unggah Bukti Penyaluran
                        </p>
                        <p className="font-body text-xs text-on-surface-muted">
                          Format JPG/PNG/WEBP, ukuran maksimal 5 MB.
                        </p>
                      </div>
                    </div>
                    <input
                      type="file"
                      name="image"
                      accept="image/jpeg,image/png,image/webp"
                      className="text-xs text-on-surface-secondary"
                    />
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-xs font-semibold text-on-surface">
                        Keterangan Foto (Caption)
                      </span>
                      <input
                        type="text"
                        name="caption"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="Contoh: Penyerahan rak buku ke kepala sekolah"
                        className="w-full rounded bg-surface-elevated border border-outline px-3.5 py-2 font-body text-sm text-on-surface"
                      />
                    </label>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                      >
                        <Icon name="upload" className="text-sm" />
                        <span>Kirim Bukti</span>
                      </button>
                    </div>
                    {proofStatus && (
                      <p
                        className={`text-xs font-label ${
                          proofStatus.type === "error" ? "text-error" : "text-primary"
                        }`}
                      >
                        {proofStatus.text}
                      </p>
                    )}
                  </form>
                </section>
              </div>

              <aside className="lg:col-span-5 flex flex-col gap-6">
                <ContributionPanel campaignId={campaign.id} />

                <section className="rounded-2xl bg-surface-elevated border border-outline p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Icon name="group_add" className="text-primary text-lg" />
                    <h2 className="font-headline text-lg font-semibold text-on-surface">
                      Ajukan Gabung Tim
                    </h2>
                  </div>
                  <p className="font-body text-sm text-on-surface-secondary">
                    Tuliskan rencana kontribusi Anda (<code>donation_plan</code>) agar Leader dapat
                    meninjau peran Anda di tim.
                  </p>
                  <form onSubmit={handleJoinSubmit} className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-xs font-semibold text-on-surface">
                        Rencana Kontribusi (donation_plan)
                      </span>
                      <textarea
                        ref={joinInputRef}
                        rows={3}
                        required
                        value={donationPlan}
                        onChange={(e) => setDonationPlan(e.target.value)}
                        placeholder="Saya ingin membantu katalogisasi buku dan mendampingi sesi membaca akhir pekan..."
                        className="w-full rounded bg-surface border border-outline px-3.5 py-2 font-body text-sm text-on-surface"
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                    >
                      <Icon name="send" className="text-sm" />
                      <span>Ajukan Gabung Tim</span>
                    </button>
                    {joinStatus && (
                      <p
                        className={`text-xs font-label ${
                          joinStatus.type === "error" ? "text-error" : "text-primary"
                        }`}
                      >
                        {joinStatus.text}
                      </p>
                    )}
                  </form>
                </section>

                <WhatsAppGroupCard
                  groupLink={campaign.group_link}
                  onRequestJoinClick={() => joinInputRef.current?.focus()}
                />
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
