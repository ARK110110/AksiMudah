"use client";

import AuthSplitCard from "../../components/AuthSplitCard";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function LoginPage() {
  const { handleAuthSuccess } = useAksiMudah();

  return <AuthSplitCard mode="login" onSuccess={handleAuthSuccess} />;
}
