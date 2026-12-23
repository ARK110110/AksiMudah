"use client";

import AuthSplitCard from "../../components/AuthSplitCard";
import { useAksiMudah } from "../../context/AksiMudahProvider";

export default function RegisterPage() {
  const { handleAuthSuccess } = useAksiMudah();

  return <AuthSplitCard mode="register" onSuccess={handleAuthSuccess} />;
}
