"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { StateSwitcherBar } from "@/components/StateSwitcherBar";
import { ErrorRetryBanner, ForbiddenCard } from "@/components/StateBanners";
import { Icon } from "@/components/Icon";
import {
  MOCK_CAMPAIGNS,
  MOCK_MEMBER_REQUESTS,
  MOCK_PROOFS,
} from "@/data/mockCampaigns";
import { formatRupiah } from "@/lib/formatters";
import { campaignService, memberService, contributionService, proofService } from "@/services/endpoints";

const TABS = [
  { id: "ringkasan", label: "Ringkasan Kampanye" },
  { id: "anggota", label: "Anggota Tim", badge: 2 },
  { id: "kontribusi", label: "Kontribusi" },
  { id: "bukti", label: "Bukti Penyaluran" },
  { id: "wa", label: "Pengaturan Grup WA" },
];

export default function DashboardLeaderPage() {
  const campaign = MOCK_CAMPAIGNS[0];
  const [uiState, setUiState] = useState("normal");
  const [activeTab, setActiveTab] = useState("ringkasan");
  const [members, setMembers] = useState(MOCK_MEMBER_REQUESTS);
  const [groupLink, setGroupLink] = useState(campaign.group_link);
  const [leaderContact, setLeaderContact] = useState(campaign.leader_contact);
  const [notice, setNotice] = useState("");

  const isEmpty = uiState === "empty";

  const handleMemberAction = async (memberId, status) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    setNotice(`Anggota #${memberId} ditandai ${status}.`);
    try {
      await memberService.updateStatus(campaign.id, memberId, status);
    } catch {
      // Fallback optimistis untuk mode pratinjau tanpa backend aktif
    }
  };

  const handleCompleteCampaign = async () => {
    setNotice("Permintaan penyelesaian kampanye dikirim ke API.");
    try {
      await campaignService.complete(campaign.id);
    } catch {
      // Ignore in offline preview
    }
  };

  const handleSaveWa = async (e) => {
    e.preventDefault();
    setNotice("Pengaturan Grup WA diperbarui.");
    try {
      await campaignService.update(campaign.id, {
        group_link: groupLink,
        leader_contact: leaderContact,
      });
    } catch {
      // Ignore in offline preview
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <StateSwitcherBar uiState={uiState} onChange={setUiState} />
      <Navbar variant="leader" />

      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
          {uiState === "error" && (
            <ErrorRetryBanner
              title="Gagal memperbarui data Dashboard Leader"
              message="Perubahan terakhir belum tersimpan. Periksa koneksi Anda lalu coba ulang."
              onRetry={() => setUiState("normal")}
            />
          )}

          {uiState === "forbidden" && (
            <ForbiddenCard
              title="Akses Ditolak — Khusus Pemilik Kampanye (403)"
              message="Dashboard Leader hanya dapat diakses oleh team_leader pemilik kampanye ini. Masuk dengan akun Leader yang sesuai untuk mengelola tim dan verifikasi."
              actionLabel="Simulasi Masuk Sebagai Pemilik"
              onAction={() => setUiState("normal")}
            />
          )}

          {uiState === "skeleton" && (
            <div className="flex flex-col gap-6 animate-pulse" aria-busy="true">
              <div className="w-1/2 h-10 rounded bg-outline" />
              <div className="w-full h-12 rounded bg-outline" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-28 rounded-xl bg-outline" />
                <div className="h-28 rounded-xl bg-outline" />
                <div className="h-28 rounded-xl bg-outline" />
              </div>
            </div>
          )}

          {uiState !== "forbidden" && uiState !== "skeleton" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h1 className="font-headline text-3xl font-bold text-on-surface">
                    {campaign.title}
                  </h1>
                  <p className="font-body text-sm text-on-surface-secondary">
                    Pemimpin Kampanye: {campaign.leader_name} · {campaign.beneficiary_name}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-label text-xs font-semibold">
                    <Icon name="check_circle" className="text-xs" />
                    Status: Aktif
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-warning text-on-warning font-label text-xs font-semibold">
                    <Icon name="info" className="text-xs" />
                    Butuh Pendampingan
                  </span>
                </div>
              </div>

              {/* Read-Only Admin Review Banner (NO admin approval controls here) */}
              <div className="rounded-xl bg-surface-card border border-outline p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Icon name="fact_check" className="text-primary text-lg mt-0.5" />
                  <div>
                    <p className="font-label text-sm font-semibold text-on-surface-card">
                      Catatan Tinjauan Admin (Hanya Baca): Lolos Kualifikasi
                    </p>
                    <p className="font-body text-sm text-on-surface-secondary">
                      &quot;{campaign.admin_review_note}&quot;
                    </p>
                  </div>
                </div>
                <span className="font-label text-xs text-on-surface-secondary">
                  Diperbarui {campaign.admin_review_updated}
                </span>
              </div>

              {notice && (
                <div className="rounded-lg bg-surface-elevated border border-primary px-4 py-2.5 text-sm text-primary font-label">
                  {notice}
                </div>
              )}

              <div role="tablist" aria-label="Bagian Dashboard Leader" className="flex items-center gap-2 border-b border-outline overflow-x-auto">
                {TABS.map((t) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(t.id)}
                      className={`px-4 py-3 border-b-2 font-label text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2 ${
                        active
                          ? "border-primary text-primary"
                          : "border-transparent text-on-surface-secondary hover:text-on-surface"
                      }`}
                    >
                      <span>{t.label}</span>
                      {t.badge && !isEmpty && members.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-warning text-on-warning font-label text-xs tabular-nums">
                          {members.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {activeTab === "ringkasan" && (
                <section className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-xl bg-surface-elevated border border-outline p-5 flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-on-surface-secondary">
                        Dana Terverifikasi
                      </span>
                      <p className="font-mono text-2xl font-semibold text-primary tabular-nums">
                        {formatRupiah(campaign.collected_amount)}
                      </p>
                      <span className="font-body text-sm text-on-surface-muted tabular-nums">
                        Target: {formatRupiah(campaign.target_amount)} (74%)
                      </span>
                    </div>
                    <div className="rounded-xl bg-surface-elevated border border-outline p-5 flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-on-surface-secondary">
                        Permintaan Gabung Tim
                      </span>
                      <p className="font-headline text-2xl font-semibold text-on-surface tabular-nums">
                        {isEmpty ? "0 Menunggu" : `${members.length} Menunggu`}
                      </p>
                      <span className="font-body text-sm text-on-surface-muted">
                        9 anggota sudah disetujui
                      </span>
                    </div>
                    <div className="rounded-xl bg-surface-elevated border border-outline p-5 flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-on-surface-secondary">
                        Status Pendampingan
                      </span>
                      <p className="font-headline text-2xl font-semibold text-on-surface">
                        Aktif (Butuh Mentor)
                      </p>
                      <span className="font-mono text-xs text-on-surface-muted">
                        needs_mentoring: true
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-surface-elevated border border-outline p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-1 max-w-xl">
                      <h2 className="font-headline text-lg font-semibold text-on-surface">
                        Selesaikan Kampanye
                      </h2>
                      <p className="font-body text-sm text-on-surface-secondary">
                        Tandai kampanye sebagai selesai setelah seluruh penyaluran terdokumentasi dan
                        terverifikasi.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCompleteCampaign}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                    >
                      <Icon name="task_alt" className="text-sm" />
                      <span>Selesaikan Kampanye</span>
                    </button>
                  </div>
                </section>
              )}

              {activeTab === "anggota" && (
                <section className="rounded-2xl bg-surface-elevated border border-outline overflow-hidden">
                  <div className="p-4 border-b border-outline flex items-center justify-between">
                    <h2 className="font-headline text-lg font-semibold text-on-surface">
                      Permintaan Gabung Tim
                    </h2>
                    <span className="font-label text-xs text-on-surface-muted">
                      {isEmpty ? "0" : members.length} menunggu persetujuan
                    </span>
                  </div>
                  {isEmpty || members.length === 0 ? (
                    <div className="p-8 text-center font-body text-sm text-on-surface-secondary">
                      Belum ada permintaan gabung tim baru.
                    </div>
                  ) : (
                    <div className="divide-y divide-outline">
                      {members.map((m) => (
                        <div
                          key={m.id}
                          className="p-4 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="flex flex-col gap-1 max-w-xl">
                            <div className="flex items-center gap-2">
                              <span className="font-label text-sm font-semibold text-on-surface">
                                {m.full_name}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning text-on-warning font-label text-xs font-semibold">
                                <Icon name="schedule" className="text-xs" />
                                Menunggu
                              </span>
                            </div>
                            <p className="font-body text-sm text-on-surface-secondary">
                              Rencana Kontribusi: {m.donation_plan}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleMemberAction(m.id, "approved")}
                              className="px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-xs font-semibold"
                            >
                              Setujui
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMemberAction(m.id, "rejected")}
                              className="px-4 py-2 rounded bg-error-surface border border-error text-on-error-surface font-label text-xs font-semibold"
                            >
                              Tolak
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {activeTab === "kontribusi" && (
                <section className="rounded-2xl bg-surface-elevated border border-outline overflow-x-auto">
                  {isEmpty ? (
                    <div className="p-8 text-center font-body text-sm text-on-surface-secondary">
                      Belum ada kontribusi masuk.
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline bg-surface-card">
                          <th className="p-4 font-label text-xs font-semibold text-on-surface-card">
                            Kontributor
                          </th>
                          <th className="p-4 font-label text-xs font-semibold text-on-surface-card">
                            Jenis &amp; Rincian
                          </th>
                          <th className="p-4 font-label text-xs font-semibold text-on-surface-card">
                            Status Pembayaran / Komitmen
                          </th>
                          <th className="p-4 font-label text-xs font-semibold text-on-surface-card text-right">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline">
                        <tr>
                          <td className="p-4 font-label text-sm font-semibold text-on-surface">
                            Andi Saputra
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-olive text-on-olive font-label text-xs font-semibold mr-2">
                              Barang
                            </span>
                            <span className="font-body text-sm text-on-surface-secondary">
                              30 Buku Sains Anak
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning text-on-warning font-label text-xs font-semibold">
                              Pledged (Menunggu Verifikasi)
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                contributionService.verify(campaign.id, 10).catch(() => {})
                              }
                              className="px-3.5 py-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-xs font-semibold"
                            >
                              Verifikasi
                            </button>
                          </td>
                        </tr>
                        <tr>
                          <td className="p-4 font-label text-sm font-semibold text-on-surface">
                            Nadia Kusuma
                          </td>
                          <td className="p-4 font-mono text-xs text-on-surface tabular-nums">
                            Uang · Rp 750.000
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-xs font-semibold">
                              Terverifikasi · settlement
                            </span>
                          </td>
                          <td className="p-4 text-right font-label text-xs text-on-surface-muted">
                            Selesai
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  )}
                </section>
              )}

              {activeTab === "bukti" && (
                <section>
                  {isEmpty ? (
                    <div className="rounded-xl bg-surface-elevated border border-outline p-8 text-center font-body text-sm text-on-surface-secondary">
                      Belum ada bukti penyaluran untuk diverifikasi.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {MOCK_PROOFS.map((p) => (
                        <article
                          key={p.id}
                          className="rounded-xl bg-surface-elevated border border-outline overflow-hidden flex flex-col"
                        >
                          <img
                            src={p.image_url}
                            alt={p.caption}
                            className="w-full h-44 object-cover"
                          />
                          <div className="p-4 flex flex-col gap-3">
                            <span
                              className={`inline-flex items-center gap-1 self-start px-2.5 py-1 rounded-full font-label text-xs font-semibold ${
                                p.verified_by_leader
                                  ? "bg-primary text-on-primary"
                                  : "bg-warning text-on-warning"
                              }`}
                            >
                              {p.verified_by_leader
                                ? "Terverifikasi Leader"
                                : "Menunggu Verifikasi"}
                            </span>
                            <p className="font-body text-sm text-on-surface">{p.caption}</p>
                            <div className="flex items-center gap-2 pt-2">
                              {!p.verified_by_leader && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    proofService.verify(campaign.id, p.id).catch(() => {})
                                  }
                                  className="flex-1 px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-xs font-semibold"
                                >
                                  Verifikasi Bukti
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  proofService.remove(campaign.id, p.id).catch(() => {})
                                }
                                className="px-4 py-2 rounded bg-error-surface border border-error text-on-error-surface font-label text-xs font-semibold"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {activeTab === "wa" && (
                <section>
                  <form
                    onSubmit={handleSaveWa}
                    className="rounded-2xl bg-surface-elevated border border-outline p-6 max-w-2xl flex flex-col gap-5"
                  >
                    <h2 className="font-headline text-lg font-semibold text-on-surface">
                      Pengaturan Grup WhatsApp
                    </h2>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-xs font-semibold text-on-surface">
                        Tautan Undangan Grup (group_link)
                      </span>
                      <input
                        type="url"
                        value={groupLink}
                        onChange={(e) => setGroupLink(e.target.value)}
                        className="w-full rounded bg-surface border border-outline px-3.5 py-2.5 font-mono text-xs text-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-xs font-semibold text-on-surface">
                        Kontak Leader (leader_contact)
                      </span>
                      <input
                        type="tel"
                        value={leaderContact}
                        onChange={(e) => setLeaderContact(e.target.value)}
                        className="w-full rounded bg-surface border border-outline px-3.5 py-2.5 font-mono text-xs text-on-surface"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-4">
                      <Link href="/qualifications" className="text-xs font-label text-primary underline">
                        Kelola Kualifikasi Leader
                      </Link>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                      >
                        Simpan Pengaturan WA
                      </button>
                    </div>
                  </form>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
