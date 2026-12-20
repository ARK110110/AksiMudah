"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StateSwitcherBar } from "@/components/StateSwitcherBar";
import { ErrorRetryBanner, ForbiddenCard } from "@/components/StateBanners";
import { CampaignCard, CampaignCardSkeleton } from "@/components/CampaignCard";
import { Icon } from "@/components/Icon";
import { MOCK_CAMPAIGNS } from "@/data/mockCampaigns";

export default function LandingPage() {
  const [uiState, setUiState] = useState("normal");

  return (
    <div className="min-h-screen flex flex-col">
      <StateSwitcherBar uiState={uiState} onChange={setUiState} />
      <Navbar variant="public" />

      <main className="flex-1">
        {uiState === "error" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
            <ErrorRetryBanner
              title="Gagal memuat daftar kampanye aktif"
              message="Periksa koneksi internet Anda lalu coba muat ulang halaman."
              onRetry={() => setUiState("normal")}
            />
          </div>
        )}

        {uiState === "forbidden" ? (
          <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
            <ForbiddenCard
              title="Akses Dibatasi (403)"
              message="Halaman atau tindakan ini hanya tersedia bagi pemilik kampanye atau anggota tim yang telah disetujui oleh Leader."
              actionLabel="Kembali ke Beranda"
              onAction={() => setUiState("normal")}
            />
          </div>
        ) : (
          <>
            <section className="py-12 lg:py-16 border-b border-outline">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-6 flex flex-col gap-6">
                  <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-card border border-outline">
                    <Icon name="verified_user" className="text-primary text-sm" />
                    <span className="font-label text-xs font-semibold text-on-surface-card">
                      Gerakan Kepemimpinan Pemuda Indonesia
                    </span>
                  </div>
                  <h1 className="font-headline text-3xl lg:text-[44px] lg:leading-[50px] font-bold tracking-tight text-on-surface">
                    Aksi nyata pemuda, terverifikasi dari niat hingga penyaluran.
                  </h1>
                  <p className="font-body text-base text-on-surface-secondary max-w-prose">
                    Salurkan donasi uang via Midtrans, kontribusi barang, keahlian, atau tenaga
                    ke kampanye aktif di seluruh Indonesia. Setiap rupiah dan bukti lapangan
                    diverifikasi langsung oleh Leader tim.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/campaigns"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                    >
                      <span>Jelajahi Kampanye Aktif</span>
                      <Icon name="arrow_forward" className="text-lg" />
                    </Link>
                    <Link
                      href="/dashboard/leader"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded bg-surface-elevated border border-outline hover:bg-surface-card text-on-surface font-label text-sm font-semibold"
                    >
                      <span>Kelola Sebagai Leader</span>
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline">
                    <div>
                      <p className="font-headline text-2xl font-semibold text-primary tabular-nums">
                        42
                      </p>
                      <p className="font-body text-sm text-on-surface-secondary">
                        Kampanye Aktif
                      </p>
                    </div>
                    <div>
                      <p className="font-headline text-2xl font-semibold text-primary tabular-nums">
                        1.280+
                      </p>
                      <p className="font-body text-sm text-on-surface-secondary">
                        Pemuda Terlibat
                      </p>
                    </div>
                    <div>
                      <p className="font-headline text-2xl font-semibold text-primary tabular-nums">
                        100%
                      </p>
                      <p className="font-body text-sm text-on-surface-secondary">
                        Bukti Terbuka
                      </p>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <div className="rounded-2xl overflow-hidden border border-outline bg-surface-elevated p-2">
                    <img
                      src={MOCK_CAMPAIGNS[0].image_url}
                      alt="Relawan pemuda Indonesia menyiapkan buku dan logistik untuk aksi sosial"
                      className="w-full h-80 lg:h-96 object-cover rounded-xl"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section id="cara-kerja" className="py-12 bg-surface-elevated border-b border-outline">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
                <div className="flex flex-col gap-2 max-w-2xl">
                  <h2 className="font-headline text-3xl font-bold text-on-surface">
                    Standar transparansi AksiMudah
                  </h2>
                  <p className="font-body text-sm text-on-surface-secondary">
                    Dirancang agar donatur dan relawan selalu tahu mana komitmen yang masih
                    menunggu dan mana yang sudah terverifikasi.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="rounded-xl bg-surface border border-outline p-6 flex flex-col gap-3">
                    <Icon name="payments" className="text-primary text-2xl" />
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      Dana Terpisah dari Non-Uang
                    </h3>
                    <p className="font-body text-sm text-on-surface-secondary">
                      Bilah progres hanya menghitung donasi uang terverifikasi. Kontribusi barang,
                      keahlian, dan tenaga dicatat terpisah.
                    </p>
                  </div>
                  <div className="rounded-xl bg-surface border border-outline p-6 flex flex-col gap-3">
                    <Icon name="photo_camera" className="text-primary text-2xl" />
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      Galeri Bukti Penyaluran
                    </h3>
                    <p className="font-body text-sm text-on-surface-secondary">
                      Setiap foto penyaluran menampilkan status &quot;Terverifikasi Leader&quot;
                      atau &quot;Menunggu Verifikasi&quot; secara terbuka.
                    </p>
                  </div>
                  <div className="rounded-xl bg-surface border border-outline p-6 flex flex-col gap-3">
                    <Icon name="lock_person" className="text-primary text-2xl" />
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      Grup WhatsApp Terkendali
                    </h3>
                    <p className="font-body text-sm text-on-surface-secondary">
                      Tautan grup WA hanya terbuka bagi anggota tim yang disetujui, dan chat WA
                      tidak pernah memverifikasi donasi otomatis.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section id="kampanye-aktif" className="py-12 lg:py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <h2 className="font-headline text-3xl font-bold text-on-surface">
                      Kampanye Aktif Pilihan
                    </h2>
                    <p className="font-body text-sm text-on-surface-secondary">
                      Hanya menampilkan kampanye aktif dengan progres dana terverifikasi.
                    </p>
                  </div>
                  <Link
                    href="/campaigns"
                    className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-primary hover:underline"
                  >
                    <span>Lihat Semua Kampanye</span>
                    <Icon name="arrow_forward" className="text-sm" />
                  </Link>
                </div>

                {uiState === "skeleton" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
                    <CampaignCardSkeleton />
                    <CampaignCardSkeleton />
                    <CampaignCardSkeleton />
                  </div>
                )}

                {uiState === "empty" && (
                  <div className="rounded-2xl bg-surface-elevated border border-outline p-12 text-center flex flex-col items-center gap-4">
                    <span className="w-12 h-12 rounded-full bg-surface-card border border-outline flex items-center justify-center text-on-surface-secondary">
                      <Icon name="eco" className="text-2xl" />
                    </span>
                    <h3 className="font-headline text-lg font-semibold text-on-surface">
                      Belum ada kampanye aktif saat ini
                    </h3>
                    <p className="font-body text-sm text-on-surface-secondary max-w-md">
                      Kampanye baru sedang dalam tahap peninjauan. Anda dapat kembali beberapa saat
                      lagi atau mengajukan inisiatif baru.
                    </p>
                    <button
                      type="button"
                      onClick={() => setUiState("normal")}
                      className="px-5 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
                    >
                      Muat Ulang Daftar
                    </button>
                  </div>
                )}

                {(uiState === "normal" || uiState === "error") && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                    {MOCK_CAMPAIGNS.map((camp) => (
                      <CampaignCard key={camp.id} campaign={camp} ctaLabel="Lihat Detail Kampanye" />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
