"use client";

import { useRouter } from "next/navigation";
import AuthSplitCard from "../../components/AuthSplitCard";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function LoginPage() {
  const router = useRouter();
  const { handleAuthSuccess } = useAksiMudah();

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <AuthSplitCard
        initialMode="login"
        onSuccess={handleAuthSuccess}
        onModeChange={(nextMode) => {
          if (nextMode === "register") router.push("/register");
        }}
      />
    </section>
  );
}
