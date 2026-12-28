"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardWorkspace from "../../components/DashboardWorkspace";
import ErrorBoundary from "../../components/ErrorBoundary";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function DashboardPage() {
  const {
    viewer,
    loadingAuth,
    loadingData,
    campaigns,
    categories,
    qualifications,
    openCampaignDetail,
    handleCompleteCampaign,
    handleReviewCampaign,
    handleReviewQualification,
    handleAddCategory,
    handleDeleteCategory,
    handleDeactivateCampaign,
  } = useAksiMudah();
  const router = useRouter();

  const role = viewer?.role || "guest";
  const isAdmin = role === "admin";
  const allowed = isAdmin || role === "team_leader";

  useEffect(() => {
    if (!loadingAuth && !allowed) {
      router.replace(role === "guest" ? "/login" : "/");
    }
  }, [loadingAuth, allowed, role, router]);

  if (loadingAuth || !allowed || loadingData) {
    return <p className="px-6 py-12 text-center text-olive">Memuat dashboard...</p>;
  }

  const visibleCampaigns = isAdmin
    ? campaigns
    : campaigns.filter((c) => Number(c.leader_id) === Number(viewer.userId));

  return (
    <div className="mx-auto max-w-7xl px-6 pt-6">
      <ErrorBoundary>
        <DashboardWorkspace
          viewer={viewer}
          campaigns={visibleCampaigns}
          categories={categories}
          qualifications={qualifications}
          onSelectCampaign={(c) => openCampaignDetail(c)}
          onCompleteCampaign={handleCompleteCampaign}
          onReviewCampaign={handleReviewCampaign}
          onReviewQualification={handleReviewQualification}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onDeactivateCampaign={handleDeactivateCampaign}
        />
      </ErrorBoundary>
    </div>
  );
}
