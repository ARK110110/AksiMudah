"use client";

import { useRouter } from "next/navigation";
import ErrorBoundary from "../../components/ErrorBoundary";
import QualificationView from "../../components/QualificationView";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function QualificationPage() {
  const router = useRouter();
  const { viewer, qualifications, handleSubmitQualification } = useAksiMudah();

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
