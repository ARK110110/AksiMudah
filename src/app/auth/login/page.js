"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";

export default function AuthLoginPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("2008-09-01");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login({ email, password });
      } else {
        await register({
          full_name: fullName,
          email,
          phone: phone || null,
          birth_date: birthDate,
          password,
        });
      }
      router.push("/campaigns");
    } catch (err) {
      setError(err.message || "Autentikasi gagal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="public" />
      <main className="flex-1 py-12 px-4">
        <div className="max-w-md mx-auto rounded-2xl bg-surface-elevated border border-outline p-6 flex flex-col gap-5">
          <div className="flex gap-2 p-1 rounded-lg bg-surface-card border border-outline">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 rounded font-label text-xs font-semibold ${
                mode === "login" ? "bg-primary text-on-primary" : "text-on-surface-secondary"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-2 rounded font-label text-xs font-semibold ${
                mode === "register" ? "bg-primary text-on-primary" : "text-on-surface-secondary"
              }`}
            >
              Daftar Akun
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold">Nama Lengkap</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="rounded bg-surface border border-outline px-3 py-2 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold">Tanggal Lahir (YYYY-MM-DD)</span>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="rounded bg-surface border border-outline px-3 py-2 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold">No. HP (Opsional)</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded bg-surface border border-outline px-3 py-2 text-sm"
                  />
                </label>
              </>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded bg-surface border border-outline px-3 py-2 text-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold">Password</span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded bg-surface border border-outline px-3 py-2 text-sm"
              />
            </label>

            {error && <p className="text-xs text-error font-label">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
            >
              {submitting ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
