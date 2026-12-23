"use client";

import { useRouter } from "next/navigation";
import AuthSplitCard from "../../components/AuthSplitCard";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { handleAuthSuccess } = useAksiMudah();

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <AuthSplitCard
        initialMode="register"
        onSuccess={handleAuthSuccess}
        onModeChange={(nextMode) => {
          if (nextMode === "login") router.push("/login");
        }}
      />
    </section>
  );
}
