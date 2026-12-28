"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ErrorBoundary from "../../components/ErrorBoundary";
import ProfileAuthView from "../../components/ProfileAuthView";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function ProfilePage() {
  const router = useRouter();
  const {
    viewer,
    loadingAuth,
    handleAuthSuccess,
    handleLogout,
    handleUpdateProfile,
    handleChangePassword,
    savingProfile,
  } = useAksiMudah();

  const isAuthenticated = Boolean(viewer && viewer.role !== "guest");

  useEffect(() => {
    if (!loadingAuth && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loadingAuth, isAuthenticated, router]);

  if (loadingAuth || !isAuthenticated) {
    return (
      <div className="pt-6">
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-olive/20 bg-surface p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-4 border-b border-olive/15 pb-6">
              <div className="h-16 w-16 animate-pulse rounded-2xl bg-olive/15" />
              <div className="space-y-2">
                <div className="h-6 w-44 animate-pulse rounded-lg bg-olive/15" />
                <div className="h-4 w-56 animate-pulse rounded-lg bg-olive/10" />
              </div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="h-12 animate-pulse rounded-2xl bg-olive/10" />
              <div className="h-12 animate-pulse rounded-2xl bg-olive/10" />
              <div className="h-12 animate-pulse rounded-2xl bg-olive/10 sm:col-span-2" />
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-6">
      <ErrorBoundary>
        <ProfileAuthView
          key={viewer?.userId || "guest"}
          viewer={viewer}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onUpdateProfile={handleUpdateProfile}
          onChangePassword={handleChangePassword}
          onOpenQualification={() => router.push("/qualification")}
          savingProfile={savingProfile}
        />
      </ErrorBoundary>
    </div>
  );
}
