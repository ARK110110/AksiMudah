"use client";

import ErrorBoundary from "../../components/ErrorBoundary";
import ProfileAuthView from "../../components/ProfileAuthView";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function ProfilePage() {
  const {
    viewer,
    handleAuthSuccess,
    handleLogout,
    handleUpdateProfile,
    savingProfile,
  } = useAksiMudah();

  return (
    <div className="pt-6">
      <ErrorBoundary>
        <ProfileAuthView
          key={viewer?.userId || "guest"}
          viewer={viewer}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onUpdateProfile={handleUpdateProfile}
          savingProfile={savingProfile}
        />
      </ErrorBoundary>
    </div>
  );
}
