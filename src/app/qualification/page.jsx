"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ErrorBoundary from "../../components/ErrorBoundary";
import QualificationView from "../../components/QualificationView";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function QualificationPage() {
  const router = useRouter();
  const { viewer, qualifications, handleSubmitQualification, refreshMyQualifications } =
    useAksiMudah();

  useEffect(() => {
    refreshMyQualifications();
    window.addEventListener("focus", refreshMyQualifications);
    return () => window.removeEventListener("focus", refreshMyQualifications);
  }, [refreshMyQualifications]);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-6">
      <ErrorBoundary>
        <QualificationView
          viewer={viewer}
          qualifications={qualifications}
          onSubmitQualification={handleSubmitQualification}
          onOpenAuth={() => router.push("/login")}
        />
      </ErrorBoundary>
    </div>
  );
}
