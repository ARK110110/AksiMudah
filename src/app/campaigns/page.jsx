"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import CampaignCard from "../../components/CampaignCard";
import ErrorBoundary from "../../components/ErrorBoundary";
import { IconPlus, IconSearch } from "../../components/Icons";
import { useAksiMudah } from "../../context/AksiMudahProvider";

const MOBILE_QUERY = "(max-width: 767px)";

function subscribeMobile(callback) {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const getIsMobile = () => window.matchMedia(MOBILE_QUERY).matches;
const getServerIsMobile = () => false;

const donorsOf = (c) => Number(c.donor_count ?? 0);

const SORTERS = {
  newest: null,
  az: (a, b) => a.title.localeCompare(b.title, "id"),
  za: (a, b) => b.title.localeCompare(a.title, "id"),
  most: (a, b) => donorsOf(b) - donorsOf(a),
  least: (a, b) => donorsOf(a) - donorsOf(b),
};

export default function CampaignsPage() {
  const {
    viewer,
    categories,
    campaigns,
    loadingData,
    openFastDonate,
    openCampaignDetail,
    handleCreateAction,
  } = useAksiMudah();

  const [categoryId, setCategoryId] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [paging, setPaging] = useState({ key: "", page: 1 });
  const gridRef = useRef(null);
  const isMobile = useSyncExternalStore(subscribeMobile, getIsMobile, getServerIsMobile);

  const isLeaderOrAdmin =
    viewer?.role === "team_leader";

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (c.status !== "active" && c.status !== "completed") return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (categoryId !== "all" && String(c.category_id) !== String(categoryId))
        return false;
      if (!q) return true;
      return [c.title, c.location, c.beneficiary_name]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [campaigns, categoryId, statusFilter, search]);

  const sortedCampaigns = useMemo(
    () => (SORTERS[sortBy] ? [...filteredCampaigns].sort(SORTERS[sortBy]) : filteredCampaigns),
    [filteredCampaigns, sortBy]
  );

  // Halaman kembali ke 1 saat filter, urutan, atau ukuran halaman berubah.
  const pageSize = isMobile ? 5 : 15;
  const pagingKey = `${categoryId}|${statusFilter}|${search}|${sortBy}|${pageSize}`;
  const totalPages = Math.max(1, Math.ceil(sortedCampaigns.length / pageSize));
  const page = paging.key === pagingKey ? Math.min(paging.page, totalPages) : 1;
  const pagedCampaigns = sortedCampaigns.slice((page - 1) * pageSize, page * pageSize);

  function goToPage(next) {
    setPaging({ key: pagingKey, page: next });
    gridRef.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pt-8">
      <section className="flex flex-col space-y-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-evergreen sm:text-4xl">
              Kampanye Aktif
            </h1>
            <p className="max-w-xl text-base text-carbon/85">
              Pilih kampanye yang ingin kamu bantu atau mulai kampanyemu sendiri.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
            <div className="relative flex-1 sm:w-52 lg:w-56 lg:flex-none">
              <IconSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-olive" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul atau lokasi..."
                className="h-12 w-full rounded-full border border-olive/35 bg-surface pl-10 pr-4 text-sm text-carbon focus:border-evergreen focus:outline-none"
              />
            </div>

            <div className="relative shrink-0">
              <select
                aria-label="Filter status kampanye"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-12 w-32 cursor-pointer appearance-none rounded-full border border-olive/35 bg-surface pl-4 pr-9 text-sm font-bold text-evergreen focus:border-evergreen focus:outline-none"
              >
                <option value="active">Aktif</option>
                <option value="all">Semua</option>
                <option value="completed">Selesai</option>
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
            <div className="relative shrink-0">
              <select
                aria-label="Urutkan kampanye"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-12 w-32 cursor-pointer appearance-none rounded-full border border-olive/35 bg-surface pl-4 pr-9 text-sm font-bold text-evergreen focus:border-evergreen focus:outline-none"
                >
                <option value="newest">Terbaru</option>
                <option value="az">A - Z</option>
                <option value="za">Z - A</option>
                <option value="most">Kontributor terbanyak</option>
                <option value="least">Kontributor tersedikit</option>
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

            {isLeaderOrAdmin && (
              <button
                type="button"
                onClick={handleCreateAction}
                className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-evergreen bg-evergreen px-4 text-sm font-bold text-surface hover:bg-surface hover:text-evergreen"
              >
                <IconPlus className="h-4 w-4" />
                <span>Buat</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryId("all")}
              className={`h-10 rounded-full px-4 text-sm font-bold transition ${
                categoryId === "all"
                  ? "bg-evergreen text-surface"
                  : "border border-olive/30 bg-surface text-olive hover:bg-cream"
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(String(cat.id))}
                className={`h-10 rounded-full px-4 text-sm font-bold transition ${
                  String(categoryId) === String(cat.id)
                    ? "bg-evergreen text-surface"
                    : "border border-olive/30 bg-surface text-olive hover:bg-cream"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
          <p className="text-sm font-semibold text-olive">
            {loadingData ? "Memuat..." : `${filteredCampaigns.length} kampanye`}
          </p>
        </div>

        {loadingData && campaigns.length === 0 ? (
          <div className="rounded-3xl border border-olive/25 bg-surface p-12 text-center">
            <p className="text-lg font-bold text-evergreen">
              Memuat daftar kampanye...
            </p>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="rounded-3xl border border-olive/25 bg-surface p-12 text-center">
            <p className="text-lg font-bold text-evergreen">
              Tidak ada kampanye yang cocok
            </p>
            <p className="mt-2 text-base text-olive">
              Coba kata kunci lain atau pilih filter &ldquo;Semua&rdquo;.
            </p>
          </div>
        ) : (
          <ErrorBoundary>
            <div ref={gridRef} className="grid scroll-mt-24 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {pagedCampaigns.map((campaign, idx) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  featured={idx === 0 && pagedCampaigns.length >= 2}
                  onDonate={(c) => openFastDonate(c)}
                  onSelect={(c) => openCampaignDetail(c)}
                />
              ))}
            </div>
            {sortedCampaigns.length >= pageSize && (
              <nav aria-label="Halaman kampanye" className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1}
                  aria-label="Halaman sebelumnya"
                  className="h-11 w-11 rounded-full border border-olive/35 bg-surface text-lg font-bold text-evergreen disabled:opacity-40"
                >
                  &lt;
                </button>
                <p className="text-sm font-bold text-evergreen tabular-num">
                  {Math.min(page * pageSize, sortedCampaigns.length)} dari {sortedCampaigns.length}
                </p>
                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={page === totalPages}
                  aria-label="Halaman berikutnya"
                  className="h-11 w-11 rounded-full border border-olive/35 bg-surface text-lg font-bold text-evergreen disabled:opacity-40"
                >
                  &gt;
                </button>
              </nav>
            )}
          </ErrorBoundary>
        )}
      </section>
    </div>
  );
}
