"use client";

import { useRouter } from "next/navigation";
import ErrorBoundary from "../../components/ErrorBoundary";
import MembershipsView from "../../components/MembershipsView";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function MembershipsPage() {
  const router = useRouter();
  const { viewer, campaigns, memberships, openCampaignDetail } = useAksiMudah();

  return (
    <div className="mx-auto max-w-7xl px-6 pt-6">
      <ErrorBoundary>
        <MembershipsView
          viewer={viewer}
          campaigns={campaigns}
          memberships={memberships}
          onSelectCampaign={(c) => openCampaignDetail(c)}
          onOpenAuth={() => router.push("/login")}
        />
      </ErrorBoundary>
    </div>
  );
}
