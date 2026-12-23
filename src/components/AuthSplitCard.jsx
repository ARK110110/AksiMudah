"use client";

import Image from "next/image";
import { useState } from "react";
import { authApi } from "../services/aksimudahApi";
import { setStoredToken } from "../services/apiClient";
import { computeAgeFromBirthDate } from "../utils/format";
import { IconBrandMark, IconLock, IconShieldCheck } from "./Icons";

export default function AuthSplitCard({
  initialMode = "register",
  onSuccess,
  onClose,
  onModeChange,
}) {
  const [mode, setMode] = useState(initialMode); // "register" | "login"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [registerForm, setRegisterForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    birth_date: "2006-05-15",
    password: "",
  });

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const ageInfo = computeAgeFromBirthDate(registerForm.birth_date);
  const isRegisterLeft = mode === "register";

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (registerForm.full_name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (registerForm.password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    if (!registerForm.birth_date) {
      setError("Tanggal lahir wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        full_name: registerForm.full_name.trim(),
        email: registerForm.email.trim().toLowerCase(),
        phone: registerForm.phone.trim() || null,
        birth_date: registerForm.birth_date,
        password: registerForm.password,
      };
      const res = await authApi.register(payload);
      const token = res?.data?.token || res?.token;
      const user = res?.data?.user || res?.user || res;
      if (token) setStoredToken(token);
      setNotice("Akun berhasil dibuat. Mengarahkan ke workspace...");
      onSuccess?.({ token, user, mode: "register" });
    } catch (err) {
      setError(err?.message || "Registrasi gagal. Periksa kembali data Anda.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await authApi.login({
        email: loginForm.email.trim().toLowerCase(),
        password: loginForm.password,
      });
      const token = res?.data?.token || res?.token;
      const user = res?.data?.user || res?.user || res;
      if (token) setStoredToken(token);
      setNotice("Berhasil masuk.");
      onSuccess?.({ token, user, mode: "login" });
    } catch (err) {
      setError(err?.message || "Email atau password salah.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
    onModeChange?.(nextMode);
  }

  const showcasePanel = (
    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-evergreen p-6 text-cream sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold/15 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-olive/25 blur-2xl"
      />

      <div className="relative z-10 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-evergreen-deep/60 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold">
          <IconShieldCheck className="h-3.5 w-3.5" />
          <span>Ekosistem AksiMudah</span>
        </div>
        <h3 className="font-display text-2xl font-bold leading-snug text-surface sm:text-3xl">
          {isRegisterLeft
            ? "Satu akun untuk donasi uang, barang, keahlian, dan bukti penyaluran."
            : "Selamat datang kembali di ruang kolaborasi sosial."}
        </h3>
        <p className="text-sm leading-relaxed text-cream/85">
          {isRegisterLeft
            ? "Pantau status keanggotaan tim, buka grup koordinasi terverifikasi, dan kelola kampanye sesuai tier usia (<17 & 17+)."
            : "Lanjutkan pengelolaan kampanye, verifikasi kontribusi, dan pantau bukti penyaluran lapangan secara real-time."}
        </p>
      </div>

      <div className="relative z-10 mt-6 overflow-hidden rounded-2xl border border-cream/20 bg-evergreen-deep/40 shadow-lg">
        <div className="relative h-56 w-full sm:h-64">
          <Image
            src="/images/aksimudah-showcase.jpg"
            alt="Ilustrasi kolaborasi donasi dan penyaluran komunitas AksiMudah"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream/15 bg-evergreen-deep/80 px-4 py-3 text-xs">
          <span className="font-semibold text-cream/90">
            Transparansi Multi-Bentuk
          </span>
          <span className="rounded-full bg-gold/20 px-2.5 py-0.5 font-bold text-gold">
            Uang · Barang · Keahlian · Tenaga
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-olive/25 bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-olive/15 bg-cream-soft px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-evergreen text-gold">
            <IconBrandMark className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-olive">
              AksiMudah Account
            </p>
            <h2 className="font-display text-lg font-bold text-evergreen">
              {isRegisterLeft ? "Daftar Akun Baru" : "Masuk ke Akun"}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-olive/20 bg-canvas p-1">
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              isRegisterLeft
                ? "bg-evergreen text-cream shadow-xs"
                : "text-carbon/75 hover:text-evergreen"
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              !isRegisterLeft
                ? "bg-evergreen text-cream shadow-xs"
                : "text-carbon/75 hover:text-evergreen"
            }`}
          >
            Login
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="ml-1 rounded-full px-3 py-1.5 text-sm font-semibold text-carbon/70 hover:bg-cream"
            >
              Tutup
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Register form when mode === "register", Showcase when mode === "login" */}
        <div className={isRegisterLeft ? "lg:col-span-7" : "lg:col-span-6"}>
          {isRegisterLeft ? (
            <div className="flex h-full flex-col justify-center rounded-2xl bg-surface p-2 sm:p-4">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-evergreen">
                      Mulai Aksi Komunitas
                    </h3>
                    <p className="mt-1 text-sm text-carbon/75">
                      Sudah punya akun?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="font-bold text-evergreen underline decoration-gold decoration-2 underline-offset-2"
                      >
                        Masuk di sebelah kanan
                      </button>
                    </p>
                  </div>
                  {ageInfo.age_tier && (
                    <span className="rounded-full border border-evergreen/20 bg-evergreen-soft px-3 py-1 text-xs font-bold text-evergreen">
                      Tier: {ageInfo.age_tier} ({ageInfo.age} thn)
                    </span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-carbon">
                    Nama Lengkap
                    <input
                      required
                      minLength={2}
                      value={registerForm.full_name}
                      onChange={(e) =>
                        setRegisterForm((f) => ({ ...f, full_name: e.target.value }))
                      }
                      placeholder="Muhammad Arkaan Hakim"
                      className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
                    />
                  </label>
                  <label className="block text-sm font-semibold text-carbon">
                    Nomor HP / WhatsApp (Opsional)
                    <input
                      type="tel"
                      value={registerForm.phone}
                      onChange={(e) =>
                        setRegisterForm((f) => ({ ...f, phone: e.target.value }))
                      }
                      placeholder="081234567890"
                      className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-carbon">
                    Email
                    <input
                      type="email"
                      required
                      value={registerForm.email}
                      onChange={(e) =>
                        setRegisterForm((f) => ({ ...f, email: e.target.value }))
                      }
                      placeholder="nama@email.com"
                      className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
                    />
                  </label>
                  <label className="block text-sm font-semibold text-carbon">
                    Tanggal Lahir
                    <input
                      type="date"
                      required
                      value={registerForm.birth_date}
                      onChange={(e) =>
                        setRegisterForm((f) => ({ ...f, birth_date: e.target.value }))
                      }
                      className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block text-sm font-semibold text-carbon">
                  Password
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={registerForm.password}
                    onChange={(e) =>
                      setRegisterForm((f) => ({ ...f, password: e.target.value }))
                    }
                    placeholder="Minimal 8 karakter"
                    className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
                  />
                </label>

                {error && (
                  <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
                    {error}
                  </p>
                )}
                {notice && (
                  <p className="rounded-xl border border-evergreen/30 bg-evergreen-soft px-4 py-2.5 text-sm font-medium text-evergreen">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="h-12 w-full rounded-full bg-gold px-6 text-sm font-extrabold text-carbon transition hover:bg-gold-hover disabled:opacity-60"
                >
                  {loading ? "Mendaftarkan..." : "Buat Akun AksiMudah"}
                </button>
              </form>
            </div>
          ) : (
            showcasePanel
          )}
        </div>

        {/* RIGHT COLUMN: Showcase when mode === "register", Login form when mode === "login" */}
        <div className={isRegisterLeft ? "lg:col-span-5" : "lg:col-span-6"}>
          {isRegisterLeft ? (
            showcasePanel
          ) : (
            <div className="flex h-full flex-col justify-center rounded-2xl bg-surface p-2 sm:p-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-evergreen">
                    Masuk ke Akun
                  </h3>
                  <p className="mt-1 text-sm text-carbon/75">
                    Belum punya akun?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-bold text-evergreen underline decoration-gold decoration-2 underline-offset-2"
                    >
                      Daftar di sebelah kiri
                    </button>
                  </p>
                </div>

                <label className="block text-sm font-semibold text-carbon">
                  Email
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="nama@email.com"
                    className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
                  />
                </label>

                <label className="block text-sm font-semibold text-carbon">
                  Password
                  <input
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm((f) => ({ ...f, password: e.target.value }))
                    }
                    placeholder="••••••••"
                    className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
                  />
                </label>

                <div className="flex items-center gap-2 rounded-xl border border-olive/20 bg-cream-soft px-3.5 py-2.5 text-xs text-carbon/80">
                  <IconLock className="h-4 w-4 shrink-0 text-evergreen" />
                  <span>
                    Sesi login tersimpan aman dengan JWT Bearer Token untuk semua aksi kampanye.
                  </span>
                </div>

                {error && (
                  <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
                    {error}
                  </p>
                )}
                {notice && (
                  <p className="rounded-xl border border-evergreen/30 bg-evergreen-soft px-4 py-2.5 text-sm font-medium text-evergreen">
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="h-12 w-full rounded-full bg-gold px-6 text-sm font-extrabold text-carbon transition hover:bg-gold-hover disabled:opacity-60"
                >
                  {loading ? "Memproses..." : "Masuk Sekarang"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
