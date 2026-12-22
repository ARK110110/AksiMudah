"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import Navbar from "../../src/components/Navbar";
import SidebarDrawer from "../../src/components/SidebarDrawer";
import HeroSolarpunk from "../../src/components/HeroSolarpunk";
import CampaignCard from "../../src/components/CampaignCard";
import CampaignDetailDrawer from "../../src/components/CampaignDetailDrawer";
import CreateCampaignModal from "../../src/components/CreateCampaignModal";
import FastDonateWizard from "../../src/components/FastDonateWizard";
import DashboardWorkspace from "../../src/components/DashboardWorkspace";
import QualificationView from "../../src/components/QualificationView";
import MembershipsView from "../../src/components/MembershipsView";
import ProfileAuthView from "../../src/components/ProfileAuthView";
import Footer from "../../src/components/Footer";
import ErrorBoundary from "../../src/components/ErrorBoundary";
import {
  IconClose,
  IconPlus,
  IconSearch,
  IconShieldCheck,
} from "../../src/components/Icons";
import {
  MOCK_CAMPAIGNS,
  MOCK_CATEGORIES,
  MOCK_CONTRIBUTIONS,
  MOCK_MEMBERSHIPS,
  MOCK_PROFILES,
  MOCK_PROOFS,
  MOCK_QUALIFICATIONS,
  MOCK_REVIEWS,
} from "../../src/mocks/seedData";
import { computeAutoInterviewWIB, formatDateID } from "../../src/utils/format";
import { mapReviewDecisionToStatus } from "../../src/utils/guards";

export default function HomePage() {
  const [profiles, setProfiles] = useState(MOCK_PROFILES);
  const [viewer, setViewer] = useState(MOCK_PROFILES[0]);
  const [categories, setCategories] = useState(
    [...MOCK_CATEGORIES].sort((a, b) => a.name.localeCompare(b.name, "id"))
  );
  const [campaigns, setCampaigns] = useState(MOCK_CAMPAIGNS);
  const [memberships, setMemberships] = useState(MOCK_MEMBERSHIPS);
  const [contributions, setContributions] = useState(MOCK_CONTRIBUTIONS);
  const [proofs, setProofs] = useState(MOCK_PROOFS);
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [qualifications, setQualifications] = useState(MOCK_QUALIFICATIONS);

  const [categoryId, setCategoryId] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("catalog");

  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [fastDonateOpen, setFastDonateOpen] = useState(false);
  const [fastDonateCampaign, setFastDonateCampaign] = useState(null);
  const [fastDonateKey, setFastDonateKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === selectedCampaignId) || null,
    [campaigns, selectedCampaignId]
  );

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (categoryId !== "all" && String(c.category_id) !== String(categoryId))
        return false;
      if (!q) return true;
      return [c.title, c.location, c.beneficiary_name]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [campaigns, categoryId, statusFilter, search]);

  const totalVerifiedFunds = useMemo(
    () =>
      campaigns.reduce(
        (sum, c) => sum + Number(c.live_collected_amount ?? c.collected_amount ?? 0),
        0
      ),
    [campaigns]
  );
  const activeCampaignCount = useMemo(
    () => campaigns.filter((c) => c.status === "active").length,
    [campaigns]
  );
  const totalMembersCount = useMemo(
    () => campaigns.reduce((sum, c) => sum + Number(c.members_count || 0), 0),
    [campaigns]
  );
  const pendingModerationCount = useMemo(
    () =>
      campaigns.filter((c) => c.status === "pending_approval").length +
      (viewer?.role === "admin"
        ? qualifications.filter((q) => q.status === "pending").length
        : 0),
    [campaigns, qualifications, viewer]
  );

  function notify(msg) {
    setNotice(msg);
  }

  function openFastDonate(campaign = null) {
    setFastDonateCampaign(campaign);
    setFastDonateKey((k) => k + 1);
    setFastDonateOpen(true);
  }

  function handleCreateAction() {
    if (viewer?.role === "team_leader" || viewer?.role === "admin") {
      setCreateOpen(true);
      return;
    }
    setActiveTab("qualification");
    notify("Ajukan diri sebagai Leader terlebih dahulu untuk membuat kampanye.");
  }

  function handleCreateCampaign(payload) {
    const nextId = Math.max(100, ...campaigns.map((c) => c.id)) + 1;
    const newItem = {
      id: nextId,
      leader_id: viewer.userId,
      leader_name: viewer.full_name,
      leader_initials: viewer.initials,
      ...payload,
      collected_amount: 0,
      live_collected_amount: 0,
      members_count: 1,
      days_left: 30,
      cover_image: "/images/hero-donation.jpg",
      created_at: new Date().toISOString(),
    };
    setCampaigns((prev) => [newItem, ...prev]);
    setStatusFilter("all");
    setActiveTab("catalog");
    notify(`Kampanye "${newItem.title}" berhasil diajukan.`);
  }

  function handleUpdateCampaign(campaignId, patch) {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === campaignId ? { ...c, ...patch } : c))
    );
    notify("Perubahan kampanye berhasil disimpan.");
  }

  function handleCompleteCampaign(campaignId) {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId && c.status === "active"
          ? { ...c, status: "completed", days_left: 0 }
          : c
      )
    );
    notify("Kampanye ditandai selesai.");
  }

  function handleReviewCampaign(campaignId, decision, note) {
    const target = campaigns.find((c) => c.id === campaignId);
    if (!target) return;
    const nextStatus = mapReviewDecisionToStatus(decision, target.status);
    setCampaigns((prev) =>
      prev.map((c) => (c.id === campaignId ? { ...c, status: nextStatus } : c))
    );
    setReviews((prev) => [
      {
        id: Date.now(),
        campaign_id: campaignId,
        reviewer_name: `${viewer.full_name} (Admin)`,
        decision,
        note: note?.trim() || `Keputusan: ${decision}`,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify(`Status kampanye diperbarui menjadi ${nextStatus}.`);
  }

  function handleJoinCampaign(campaignId, donationPlan) {
    const dup = memberships.some(
      (m) => m.campaign_id === campaignId && m.user_id === viewer.userId
    );
    if (dup) {
      notify("Anda sudah pernah mengajukan bergabung ke kampanye ini.");
      return;
    }
    setMemberships((prev) => [
      {
        id: Date.now(),
        campaign_id: campaignId,
        user_id: viewer.userId,
        applicant_name: viewer.full_name,
        email: viewer.email,
        phone: viewer.phone,
        donation_plan: donationPlan,
        status: "requested",
        approved_at: null,
      },
      ...prev,
    ]);
    notify("Pengajuan bergabung berhasil dikirim.");
  }

  function handleReviewMember(membershipId, nextStatus) {
    setMemberships((prev) =>
      prev.map((m) =>
        m.id === membershipId
          ? {
              ...m,
              status: nextStatus,
              approved_at:
                nextStatus === "approved" ? new Date().toISOString() : null,
            }
          : m
      )
    );
    if (nextStatus === "approved") {
      const mem = memberships.find((m) => m.id === membershipId);
      if (mem) {
        setCampaigns((prev) =>
          prev.map((c) =>
            c.id === mem.campaign_id
              ? { ...c, members_count: (c.members_count || 0) + 1 }
              : c
          )
        );
      }
    }
    notify(`Status anggota diperbarui menjadi ${nextStatus}.`);
  }

  function handleContributionSubmit(payload) {
    const id = Date.now();
    const orderId =
      payload.mode === "money"
        ? `AKM-${payload.campaignId}-${String(id).slice(-4)}`
        : null;

    setContributions((prev) => [
      {
        id,
        campaign_id: payload.campaignId,
        contributor_id: viewer.userId || 0,
        contributor_name: payload.donorName || viewer.full_name || "Donatur",
        type: payload.mode === "money" ? "money" : payload.type,
        amount: payload.mode === "money" ? payload.amount : 0,
        notes: payload.notes,
        payment_status: payload.mode === "money" ? "pending" : "pledged",
        verified: false,
        verified_by: null,
        midtrans_order_id: orderId,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  }

  function handleVerifyContribution(contributionId) {
    const target = contributions.find((c) => c.id === contributionId);
    if (!target || target.verified) return;

    setContributions((prev) =>
      prev.map((c) =>
        c.id === contributionId
          ? {
              ...c,
              verified: true,
              payment_status: "verified",
              verified_by: viewer.full_name,
            }
          : c
      )
    );

    if (target.type === "money" && target.amount > 0) {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === target.campaign_id
            ? {
                ...c,
                collected_amount: Number(c.collected_amount || 0) + target.amount,
                live_collected_amount:
                  Number(c.live_collected_amount || 0) + target.amount,
              }
            : c
        )
      );
    }

    notify("Kontribusi berhasil diverifikasi.");
  }

  function handleUploadProof(payload) {
    setProofs((prev) => [
      {
        id: Date.now(),
        campaign_id: payload.campaign_id,
        uploader_id: viewer.userId,
        uploader_name: viewer.full_name,
        caption: payload.caption,
        image_url: payload.image_url,
        verified_by_leader: payload.verified_by_leader,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify("Bukti penyaluran berhasil diunggah.");
  }

  function handleVerifyProof(proofId) {
    setProofs((prev) =>
      prev.map((p) =>
        p.id === proofId ? { ...p, verified_by_leader: true } : p
      )
    );
    notify("Bukti penyaluran telah diverifikasi.");
  }

  function handleDeleteProof(proofId) {
    setProofs((prev) => prev.filter((p) => p.id !== proofId));
    notify("Bukti penyaluran dihapus.");
  }

  function handleSubmitQualification({ responsibility_answers, motivation_reason }) {
    setQualifications((prev) => [
      {
        id: Math.max(0, ...prev.map((q) => q.id)) + 1,
        user_id: viewer.userId,
        applicant_name: viewer.full_name,
        applicant_email: viewer.email,
        age_tier: viewer.age_tier,
        status: "pending",
        responsibility_answers,
        motivation_reason,
        verification_note: "",
        interview_date: null,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    notify("Pengajuan menjadi Leader berhasil dikirim.");
  }

  function handleReviewQualification(qualId, nextStatus) {
    const target = qualifications.find((q) => q.id === qualId);
    if (!target) return;

    const autoInterview =
      nextStatus === "interview" && !target.interview_date
        ? computeAutoInterviewWIB()
        : target.interview_date;

    setQualifications((prev) =>
      prev.map((q) =>
        q.id === qualId
          ? {
              ...q,
              status: nextStatus,
              interview_date: autoInterview,
              verification_note:
                nextStatus === "interview"
                  ? "Jadwal wawancara otomatis +2 hari pukul 10:00 WIB."
                  : nextStatus === "approved"
                    ? "Disetujui menjadi Team Leader."
                    : "Pengajuan belum disetujui.",
            }
          : q
      )
    );

    if (nextStatus === "approved") {
      setProfiles((prev) =>
        prev.map((p) =>
          p.userId === target.user_id && p.role !== "admin"
            ? { ...p, role: "team_leader", label: `Team Leader (${p.age_tier})` }
            : p
        )
      );
    }

    notify(`Status pengajuan diperbarui menjadi ${nextStatus}.`);
  }

  function handleAddCategory(name) {
    const nextId = Math.max(0, ...categories.map((c) => c.id)) + 1;
    setCategories((prev) =>
      [...prev, { id: nextId, name }].sort((a, b) =>
        a.name.localeCompare(b.name, "id")
      )
    );
    notify(`Kategori "${name}" ditambahkan.`);
  }

  function handleDeleteCategory(catId) {
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    if (String(categoryId) === String(catId)) setCategoryId("all");
    notify("Kategori berhasil dihapus.");
  }

  function handleUpdateProfile({ full_name, phone }) {
    const initials = full_name
      .split(" ")
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("");
    setViewer((prev) => ({ ...prev, full_name, phone, initials }));
    setProfiles((prev) =>
      prev.map((p) =>
        p.userId === viewer.userId ? { ...p, full_name, phone, initials } : p
      )
    );
    notify("Profil berhasil diperbarui.");
  }

  function handleRegisterMock(newUser) {
    const initials = newUser.full_name
      .split(" ")
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("");
    const profile = {
      id: Date.now(),
      userId: Date.now(),
      ...newUser,
      initials,
      label: `${newUser.full_name} (${newUser.age_tier})`,
    };
    setProfiles((prev) => [...prev, profile]);
    setViewer(profile);
    notify(`Akun ${profile.email} berhasil dibuat.`);
  }

  const isLeaderOrAdmin = viewer?.role === "team_leader" || viewer?.role === "admin";

  return (
    <div id="beranda" className="flex min-h-screen flex-col bg-canvas text-carbon">
      <Navbar
        user={viewer}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        search={search}
        onSearchChange={setSearch}
        onOpenDrawer={() => setDrawerOpen(true)}
        onFastDonate={() => openFastDonate(null)}
        onOpenAuth={() => setActiveTab("profile")}
        pendingBadgeCount={pendingModerationCount}
      />

      <SidebarDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={viewer}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onFastDonate={() => openFastDonate(null)}
        badges={{
          dashboard: pendingModerationCount,
          memberships: memberships.filter(
            (m) => m.user_id === viewer?.userId && m.status === "approved"
          ).length,
        }}
      />

      <main className="w-full flex-1 space-y-12 pb-8 pt-6 px-6 sm:px-0 sm:pt-0">
        {notice && (
          <div
            role="status"
            className="flex items-start justify-between gap-4 rounded-2xl border border-evergreen/25 bg-surface px-6 py-4 text-base text-evergreen shadow-sm"
          >
            <div className="flex items-start gap-2">
              <IconShieldCheck className="mt-1 h-5 w-5 shrink-0 text-gold" />
              <span className="font-medium">{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Tutup notifikasi"
              className="rounded-lg p-1 text-evergreen hover:bg-cream"
            >
              <IconClose className="h-5 w-5" />
            </button>
          </div>
        )}

        {activeTab === "catalog" && (
          <>
            <HeroSolarpunk
              totalVerifiedAmount={totalVerifiedFunds}
              activeCampaignCount={activeCampaignCount}
              totalMembersCount={totalMembersCount}
              onExplore={() => {
                const el = document.getElementById("katalog-kampanye");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              onFastDonate={() => openFastDonate(null)}
            />
            <div className="w-full flex justify-center">              
              <section id="katalog-kampanye" className="space-y-8 pt-4 max-w-7xl flex flex-col">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-extrabold tracking-tight text-evergreen sm:text-4xl">
                      Kampanye Aktif
                    </h2>
                    <p className="max-w-xl text-base text-carbon/85">
                      Pilih kampanye yang ingin kamu bantu atau mulai kampanyemu sendiri.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 sm:w-64 sm:flex-none">
                      <IconSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-olive" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul atau lokasi..."
                        className="h-12 w-full rounded-full border border-olive/35 bg-surface pl-10 pr-4 text-base text-carbon focus:border-evergreen focus:outline-none"
                      />
                    </div>
                    <select
                      aria-label="Filter status kampanye"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-12 rounded-full border border-olive/35 bg-surface px-4 text-sm font-bold text-evergreen focus:border-evergreen focus:outline-none"
                    >
                      <option value="active">Aktif</option>
                      <option value="all">Semua</option>
                      <option value="pending_approval">Menunggu</option>
                      <option value="completed">Selesai</option>
                    </select>
                    {isLeaderOrAdmin && (
                      <button
                        type="button"
                        onClick={handleCreateAction}
                        className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-evergreen bg-surface px-4 text-sm font-bold text-evergreen hover:bg-evergreen hover:text-surface"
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
                    {filteredCampaigns.length} kampanye
                  </p>
                </div>

                {filteredCampaigns.length === 0 ? (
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
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {filteredCampaigns.map((campaign, idx) => (
                        <CampaignCard
                          key={campaign.id}
                          campaign={campaign}
                          featured={idx === 0 && filteredCampaigns.length >= 2}
                          onDonate={(c) => openFastDonate(c)}
                          onSelect={(c) => setSelectedCampaignId(c.id)}
                        />
                      ))}
                    </div>
                  </ErrorBoundary>
                )}
              </section>
            </div>
            
            <div className="w-full flex justify-center">              
              <section className="rounded-3xl border border-olive/20 bg-cream p-6 sm:p-10 flex flex-col max-w-7xl">
                <div>
                  <h2 className="text-3xl font-extrabold text-evergreen">
                    Bukti Penyaluran
                  </h2>
                  <p className="mt-1 text-base text-carbon/80">
                    Dokumentasi langsung dari penyaluran di lapangan.
                  </p>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {proofs.slice(0, 4).map((proof) => (
                    <article
                      key={proof.id}
                      className="overflow-hidden rounded-2xl border border-olive/20 bg-surface"
                    >
                      <div className="relative h-40 w-full bg-evergreen-soft">
                        <Image
                          src={proof.image_url}
                          alt={proof.caption}
                          fill
                          unoptimized={proof.image_url?.startsWith("blob:")}
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <p className="line-clamp-2 text-sm font-semibold text-carbon">
                          {proof.caption}
                        </p>
                        <p className="mt-2 text-xs text-olive">
                          {proof.uploader_name} · {formatDateID(proof.created_at)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>              
          </>
        )}

        {activeTab === "dashboard" && (
          <ErrorBoundary>
            <DashboardWorkspace
              viewer={viewer}
              campaigns={campaigns}
              categories={categories}
              qualifications={qualifications}
              onSelectCampaign={(c) => setSelectedCampaignId(c.id)}
              onCompleteCampaign={handleCompleteCampaign}
              onReviewCampaign={handleReviewCampaign}
              onReviewQualification={handleReviewQualification}
              onAddCategory={handleAddCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          </ErrorBoundary>
        )}

        {activeTab === "qualification" && (
          <ErrorBoundary>
            <QualificationView
              viewer={viewer}
              qualifications={qualifications}
              onSubmitQualification={handleSubmitQualification}
              onOpenAuth={() => setActiveTab("profile")}
            />
          </ErrorBoundary>
        )}

        {activeTab === "memberships" && (
          <ErrorBoundary>
            <MembershipsView
              viewer={viewer}
              campaigns={campaigns}
              memberships={memberships}
              onSelectCampaign={(c) => setSelectedCampaignId(c.id)}
              onOpenAuth={() => setActiveTab("profile")}
            />
          </ErrorBoundary>
        )}

        {activeTab === "profile" && (
          <ErrorBoundary>
            <ProfileAuthView
              viewer={viewer}
              profiles={profiles}
              onSwitchProfile={(p) => {
                setViewer(p);
                notify(`Beralih ke akun: ${p.label}`);
              }}
              onUpdateProfile={handleUpdateProfile}
              onRegisterMock={handleRegisterMock}
            />
          </ErrorBoundary>
        )}
      </main>

      <Footer
        onSelectTab={setActiveTab}
        onFastDonate={() => openFastDonate(null)}
      />

      <CampaignDetailDrawer
        campaign={selectedCampaign}
        viewer={viewer}
        memberships={memberships}
        contributions={contributions}
        proofs={proofs}
        reviews={reviews}
        onClose={() => setSelectedCampaignId(null)}
        onDonate={(c) => openFastDonate(c)}
        onUpdateCampaign={handleUpdateCampaign}
        onCompleteCampaign={handleCompleteCampaign}
        onJoinCampaign={handleJoinCampaign}
        onReviewMember={handleReviewMember}
        onVerifyContribution={handleVerifyContribution}
        onUploadProof={handleUploadProof}
        onVerifyProof={handleVerifyProof}
        onDeleteProof={handleDeleteProof}
      />

      <CreateCampaignModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        viewer={viewer}
        categories={categories}
        onCreateCampaign={handleCreateCampaign}
      />

      <FastDonateWizard
        key={fastDonateKey}
        open={fastDonateOpen}
        campaigns={campaigns}
        initialCampaign={fastDonateCampaign}
        viewer={viewer}
        onClose={() => setFastDonateOpen(false)}
        onSubmitContribution={handleContributionSubmit}
      />
    </div>
  );
}
