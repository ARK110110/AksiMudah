"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import HeroSolarpunk from "../components/HeroSolarpunk";
import CampaignCard from "../components/CampaignCard";
import ErrorBoundary from "../components/ErrorBoundary";
import { IconArrowRight } from "../components/Icons";
import { useAksiMudah } from "../context/AksiMudahProvider";
import { formatDateID } from "../utils/format";

export default function LandingPage() {
  const router = useRouter();
  const {
    campaigns,
    proofs,
    loadingData,
    totalVerifiedFunds,
    activeCampaignCount,
    totalMembersCount,
    openFastDonate,
    openCampaignDetail,
  } = useAksiMudah();

  const featuredCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === "active").slice(0, 3),
    [campaigns]
  );

  return (
    <div className="space-y-14">
      <HeroSolarpunk
        totalVerifiedAmount={totalVerifiedFunds}
        activeCampaignCount={activeCampaignCount}
        totalMembersCount={totalMembersCount}
        onExplore={() => router.push("/campaigns")}
        onFastDonate={() => openFastDonate(null)}
      />

      <section className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-olive">
              Aksi Pilihan
            </p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-evergreen sm:text-4xl">
              Kampanye yang Sedang Berjalan
            </h2>
            <p className="max-w-xl text-base text-carbon/80">
              Mulai berdonasi uang secara instan atau bergabung menjadi relawan tim untuk kontribusi barang, keahlian, dan tenaga.
            </p>
          </div>

          <Link
            href="/campaigns"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-evergreen px-6 text-sm font-bold text-cream transition hover:bg-evergreen-deep"
          >
            <span>Lihat Semua Kampanye</span>
            <IconArrowRight className="h-4 w-4 text-gold" />
          </Link>
        </div>

        <div className="mt-8">
          {loadingData && featuredCampaigns.length === 0 ? (
            <div className="rounded-3xl border border-olive/25 bg-surface p-12 text-center">
              <p className="text-lg font-bold text-evergreen">
                Memuat kampanye pilihan...
              </p>
            </div>
          ) : featuredCampaigns.length === 0 ? (
            <div className="rounded-3xl border border-olive/25 bg-surface p-12 text-center">
              <p className="text-lg font-bold text-evergreen">
                Belum ada kampanye aktif saat ini
              </p>
              <Link
                href="/campaigns"
                className="mt-4 inline-flex h-11 items-center rounded-full bg-gold px-6 text-sm font-bold text-carbon"
              >
                Buka Halaman Kampanye
              </Link>
            </div>
          ) : (
            <ErrorBoundary>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredCampaigns.map((campaign, idx) => (
                  <CampaignCard
                    key={campaign.id}
                    campaign={campaign}
                    featured={idx === 0 && featuredCampaigns.length >= 2}
                    onDonate={(c) => openFastDonate(c)}
                    onSelect={(c) => openCampaignDetail(c)}
                  />
                ))}
              </div>
            </ErrorBoundary>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <div className="rounded-3xl border border-olive/20 bg-cream p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-evergreen">
                Bukti Penyaluran
              </h2>
              <p className="mt-1 text-base text-carbon/80">
                Dokumentasi langsung dari penyaluran di lapangan.
              </p>
            </div>
            <Link
              href="/campaigns"
              className="text-sm font-bold text-evergreen underline decoration-gold decoration-2 underline-offset-4"
            >
              Jelajahi Kampanye →
            </Link>
          </div>

          {proofs.length === 0 ? (
            <p className="mt-6 text-base text-olive">
              Belum ada bukti penyaluran yang diunggah.
            </p>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {proofs.slice(0, 4).map((proof) => (
                <article
                  key={proof.id}
                  className="overflow-hidden rounded-2xl border border-olive/20 bg-surface"
                >
                  <div className="relative h-40 w-full bg-evergreen-soft">
                    <Image
                      src={proof.image_url}
                      alt={proof.caption || "Bukti penyaluran"}
                      fill
                      unoptimized={
                        proof.image_url?.startsWith("blob:") ||
                        proof.image_url?.startsWith("http")
                      }
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="line-clamp-2 text-sm font-semibold text-carbon">
                      {proof.caption || "Dokumentasi penyaluran"}
                    </p>
                    <p className="mt-2 text-xs text-olive">
                      {proof.uploader_name || "Tim Lapangan"} ·{" "}
                      {formatDateID(proof.created_at)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
