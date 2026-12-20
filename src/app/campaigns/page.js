"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StateSwitcherBar } from "@/components/StateSwitcherBar";
import { ErrorRetryBanner, ForbiddenCard } from "@/components/StateBanners";
import { CampaignCard, CampaignCardSkeleton } from "@/components/CampaignCard";
import { Icon } from "@/components/Icon";
import { MOCK_CAMPAIGNS } from "@/data/mockCampaigns";

const CATEGORIES = ["all", "Pendidikan", "Lingkungan", "Air Bersih"];

export default function CampaignsPage() {
  const [uiState, setUiState] = useState("normal");
  const [category, setCategory] = useState("all");

  const filtered =
    category === "all"
      ? MOCK_CAMPAIGNS
      : MOCK_CAMPAIGNS.filter((c) => c.category_name === category);

  return (
    <div className="min-h-screen flex flex-col">
      <StateSwitcherBar uiState={uiState} onChange={setUiState} />
      <Navbar variant="public" />

      <main className="flex-1 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="font-headline text-3xl font-bold text-on-surface">
                Kampanye Aktif AksiMudah
              </h1>
              <p className="font-body text-sm text-on-surface-secondary max-w-prose">
                Menampilkan kampanye berstatus aktif. Bilah dana hanya menghitung donasi uang yang
                telah terverifikasi, terpisah dari komitmen barang, keahlian, dan tenaga.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setUiState("normal");
                    }}
                    className={`px-3.5 py-1.5 rounded-full font-label text-xs font-semibold ${
                      active
                        ? "bg-primary text-on-primary"
                        : "bg-surface-elevated border border-outline text-on-surface-secondary"
                    }`}
                  >
                    {cat === "all" ? `Semua (${MOCK_CAMPAIGNS.length})` : cat}
                  </button>
                );
              })}
            </div>
          </div>

          {uiState === "error" && (
            <ErrorRetryBanner
              title="Tidak dapat memuat daftar kampanye"
              message="Terjadi gangguan jaringan saat mengambil data kampanye aktif."
              onRetry={() => setUiState("normal")}
            />
          )}

          {uiState === "forbidden" && (
            <ForbiddenCard
              title="Akses Ditolak (403)"
              message="Anda tidak memiliki izin untuk melihat draf kampanye yang belum aktif atau ditangguhkan."
              actionLabel="Tampilkan Kampanye Aktif"
              onAction={() => setUiState("normal")}
            />
          )}

          {uiState === "skeleton" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
              <CampaignCardSkeleton />
              <CampaignCardSkeleton />
              <CampaignCardSkeleton />
            </div>
          )}

          {uiState === "empty" || (uiState === "normal" && filtered.length === 0) ? (
            <div className="rounded-2xl bg-surface-elevated border border-outline p-12 text-center flex flex-col items-center gap-4">
              <span className="w-12 h-12 rounded-full bg-surface-card border border-outline flex items-center justify-center text-on-surface-secondary">
                <Icon name="search_off" className="text-2xl" />
              </span>
              <h2 className="font-headline text-lg font-semibold text-on-surface">
                Tidak ada kampanye aktif untuk kategori ini
              </h2>
              <p className="font-body text-sm text-on-surface-secondary max-w-md">
                Coba pilih kategori lain atau tampilkan semua kampanye aktif yang tersedia.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setUiState("normal");
                }}
                className="px-5 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
              >
                Tampilkan Semua Kategori
              </button>
            </div>
          ) : null}

          {uiState !== "skeleton" && uiState !== "forbidden" && uiState !== "empty" && filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filtered.map((camp) => (
                <CampaignCard key={camp.id} campaign={camp} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
