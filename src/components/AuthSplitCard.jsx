"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { authApi } from "../services/aksimudahApi";
import { setStoredToken } from "../services/apiClient";
import { IconBrandMarkDark, IconEye, IconEyeOff, IconLock } from "./Icons";

export default function AuthSplitCard({
  mode = "register",
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [registerForm, setRegisterForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    birth_date: "2006-05-15",
    password: "",
    confirm_password: "",
  });

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
    confirm_password: "",
  });

  const isRegister = mode === "register";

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
    if (registerForm.password !== registerForm.confirm_password) {
      setError("Konfirmasi password tidak cocok.");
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
      setNotice("Akun berhasil dibuat. Mengarahkan ke kampanye...");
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

  const showcasePanel = (
    <div className="relative hidden h-full flex-col overflow-hidden rounded-3xl bg-evergreen p-8 text-cream lg:flex lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-gold/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-olive/25 blur-3xl"
      />

      <div className="relative z-10 space-y-3">
        <h2 className="font-display text-3xl font-bold leading-snug text-surface sm:text-4xl">
          {isRegister
            ? "Satu akun untuk donasi uang, barang, keahlian, dan bukti penyaluran."
            : "Selamat datang kembali di ruang kolaborasi sosial."}
        </h2>
        <p className="text-sm leading-relaxed text-cream/85 sm:text-base">
          {isRegister
            ? "Pantau status keanggotaan tim, buka grup koordinasi terverifikasi, dan kelola kampanye bersama komunitas."
            : "Lanjutkan pengelolaan kampanye, verifikasi kontribusi, dan pantau bukti penyaluran lapangan secara real-time."}
        </p>
      </div>

      {/* <div className="relative z-10 mt-8 overflow-hidden rounded-2xl border border-cream/20 bg-evergreen-deep/40 shadow-xl"> */}
        <div className="relative h-full w-full rounded-2xl border border-cream/20 bg-evergreen-deep/40 shadow-xl overflow-hidden mt-8">
          <Image
            src="https://res.cloudinary.com/j3vazowg/image/upload/v1798071115/download_1.jpg"
            alt="Ilustrasi kolaborasi donasi dan penyaluran komunitas AksiMudah"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="eager"
            className="object-cover"
          />
        </div>
      {/* </div> */}
    </div>
  );

  const registerFormPanel = (
    <div className="flex h-full flex-col justify-center px-2 py-4 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-lg space-y-6">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <IconBrandMarkDark className="h-8 w-8 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-evergreen">
            Aksi<span className="text-gold">Mudah</span>
          </span>
        </Link>

        <div>
          <h1 className="font-display text-3xl font-extrabold text-evergreen">
            Mulai Aksi Komunitas
          </h1>
          <p className="mt-1.5 text-sm text-carbon/75">
            Buat akun untuk berdonasi, bergabung dengan tim relawan, atau memimpin kampanye.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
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
                placeholder="John Doe"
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
                placeholder="john@email.com"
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

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-carbon">
              Password
              <div className="relative mt-1.5">
                <input
                  type={showRegPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={registerForm.password}
                  onChange={(e) =>
                    setRegisterForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder="Minimal 8 karakter"
                  className="h-11 w-full rounded-xl border border-olive/30 bg-canvas pl-3.5 pr-11 text-sm focus:border-evergreen focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword((v) => !v)}
                  aria-label={showRegPassword ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-olive hover:text-evergreen"
                >
                  {showRegPassword ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <label className="block text-sm font-semibold text-carbon">
              Konfirmasi Password
              <div className="relative mt-1.5">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={registerForm.confirm_password}
                  onChange={(e) =>
                    setRegisterForm((f) => ({ ...f, confirm_password: e.target.value }))
                  }
                  placeholder="Ulangi password"
                  className="h-11 w-full rounded-xl border border-olive/30 bg-canvas pl-3.5 pr-11 text-sm focus:border-evergreen focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-olive hover:text-evergreen"
                >
                  {showConfirmPassword ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
                </button>
              </div>
            </label>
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
            {loading ? "Mendaftarkan..." : "Buat Akun AksiMudah"}
          </button>
        </form>

        <p className="text-center text-sm text-carbon/75">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-bold text-evergreen underline decoration-gold decoration-2 underline-offset-4"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );

  const loginFormPanel = (
    <div className="flex h-full flex-col justify-center px-2 py-4 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <IconBrandMarkDark className="h-8 w-8 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-evergreen">
            Aksi<span className="text-gold">Mudah</span>
          </span>
        </Link>

        <div>
          <h1 className="font-display text-3xl font-extrabold text-evergreen">
            Masuk ke Akun
          </h1>
          <p className="mt-1.5 text-sm text-carbon/75">
            Gunakan email dan password terdaftar untuk melanjutkan aktivitas kampanye.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block text-sm font-semibold text-carbon">
            Email
            <input
              type="email"
              required
              value={loginForm.email}
              onChange={(e) =>
                setLoginForm((f) => ({ ...f, email: e.target.value }))
              }
              placeholder="john@email.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-canvas px-3.5 text-sm focus:border-evergreen focus:outline-none"
            />
          </label>

          <label className="block text-sm font-semibold text-carbon">
            Password
            <div className="relative mt-1.5">
              <input
                type={showLoginPassword ? "text" : "password"}
                required
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm((f) => ({ ...f, password: e.target.value }))
                }
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-olive/30 bg-canvas pl-3.5 pr-11 text-sm focus:border-evergreen focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword((v) => !v)}
                aria-label={showLoginPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-olive hover:text-evergreen"
              >
                {showLoginPassword ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          <div className="flex items-center gap-2 rounded-xl border border-olive/20 bg-cream-soft px-3.5 py-2.5 text-xs text-carbon/80">
            <IconLock className="h-4 w-4 shrink-0 text-evergreen" />
            <span>
              Sesi login tersimpan aman untuk berdonasi, bergabung tim, dan mengelola kampanye.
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

        <p className="text-center text-sm text-carbon/75">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-bold text-evergreen underline decoration-gold decoration-2 underline-offset-4"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );

  return (
    <div className="grid min-h-screen w-full bg-surface p-4 sm:p-6 lg:grid-cols-12 lg:gap-6">
      {isRegister ? (
        <>
          <div className="lg:col-span-7">{registerFormPanel}</div>
          <div className="lg:col-span-5">{showcasePanel}</div>
        </>
      ) : (
        <>
          <div className="order-2 lg:order-1 lg:col-span-5">{showcasePanel}</div>
          <div className="order-1 lg:order-2 lg:col-span-7">{loginFormPanel}</div>
        </>
      )}
    </div>
  );
}