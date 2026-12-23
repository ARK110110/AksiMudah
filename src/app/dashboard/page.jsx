"use client";

import DashboardWorkspace from "../../components/DashboardWorkspace";
import ErrorBoundary from "../../components/ErrorBoundary";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function DashboardPage() {
  const {
    viewer,
    campaigns,
    categories,
    qualifications,
    openCampaignDetail,
    handleCompleteCampaign,
    handleReviewCampaign,
    handleReviewQualification,
    handleAddCategory,
    handleDeleteCategory,
  } = useAksiMudah();

  return (
    <div className="mx-auto max-w-7xl px-6 pt-6">
      <ErrorBoundary>
        <DashboardWorkspace
          viewer={viewer}
          campaigns={campaigns}
          categories={categories}
          qualifications={qualifications}
          onSelectCampaign={(c) => openCampaignDetail(c)}
          onCompleteCampaign={handleCompleteCampaign}
          onReviewCampaign={handleReviewCampaign}
          onReviewQualification={handleReviewQualification}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      </ErrorBoundary>
    </div>
  );
}
