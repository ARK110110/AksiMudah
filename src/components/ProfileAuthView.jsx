"use client";

import { useState } from "react";
import { IconLock, IconShieldCheck, IconUser } from "../../src/components/Icons";
import { computeAgeFromBirthDate } from "../../src/utils/format";

export default function ProfileAuthView({
  viewer,
  profiles,
  onSwitchProfile,
  onUpdateProfile,
  onRegisterMock,
}) {
  const isGuest = !viewer || viewer.role === "guest";
  const [authMode, setAuthMode] = useState("login");
  const [fullName, setFullName] = useState(viewer?.full_name || "");
  const [phone, setPhone] = useState(viewer?.phone || "");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regBirthDate, setRegBirthDate] = useState("2010-01-15");
  const [regPhone, setRegPhone] = useState("");
  const [error, setError] = useState("");

  const previewAge = computeAgeFromBirthDate(regBirthDate);

  function handleSaveProfile(e) {
    e.preventDefault();
    setError("");
    if (fullName.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    onUpdateProfile({
      full_name: fullName.trim(),
      phone: phone.trim(),
    });
  }

  function handleRegister(e) {
    e.preventDefault();
    setError("");
    const normalizedEmail = regEmail.trim().toLowerCase();
    if (regName.trim().length < 2) {
      setError("Nama lengkap wajib diisi.");
      return;
    }
    if (!normalizedEmail.includes("@")) {
      setError("Email tidak valid.");
      return;
    }
    if (regPassword.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    const duplicate = profiles.some(
      (p) => p.email && p.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      setError("Email sudah terdaftar.");
      return;
    }
    const { age, age_tier } = computeAgeFromBirthDate(regBirthDate);
    onRegisterMock({
      full_name: regName.trim(),
      email: normalizedEmail,
      phone: regPhone.trim(),
      birth_date: regBirthDate,
      age,
      age_tier,
      role: "user",
    });
  }

  return (
    <section className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div>
          <h2 className="text-3xl font-extrabold text-evergreen">
            {isGuest ? "Masuk atau Daftar Akun" : "Profil Akun"}
          </h2>
        </div>

        {isGuest ? (
          <div className="rounded-3xl border border-olive/25 bg-surface p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-canvas p-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setError("");
                }}
                className={`h-10 rounded-xl text-sm font-bold ${
                  authMode === "login"
                    ? "bg-evergreen text-surface"
                    : "text-carbon"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setError("");
                }}
                className={`h-10 rounded-xl text-sm font-bold ${
                  authMode === "register"
                    ? "bg-evergreen text-surface"
                    : "text-carbon"
                }`}
              >
                Daftar
              </button>
            </div>

            {authMode === "login" ? (
              <div className="space-y-4">
                <p className="text-base text-carbon/85">
                  Pilih salah satu akun di sisi kanan untuk masuk dan menguji hak akses.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="email@contoh.id"
                  className="h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                />
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Password (minimal 8 karakter)"
                  className="h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-evergreen">
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={regBirthDate}
                      onChange={(e) => setRegBirthDate(e.target.value)}
                      className="mt-1 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-evergreen">
                      Nomor Telepon (Opsional)
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="08xx-xxxx-xxxx"
                      className="mt-1 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                    />
                  </div>
                </div>
                {previewAge.age !== null && (
                  <p className="rounded-xl bg-evergreen-soft px-4 py-2 text-sm font-bold text-evergreen">
                    Usia: {previewAge.age} tahun ({previewAge.age_tier})
                  </p>
                )}
                {error && (
                  <p className="text-sm font-bold text-red-700">{error}</p>
                )}
                <button
                  type="submit"
                  className="h-12 rounded-full bg-gold px-8 text-base font-bold text-carbon hover:bg-gold-hover"
                >
                  Buat Akun
                </button>
              </form>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-olive/25 bg-surface p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-evergreen text-xl font-extrabold text-cream">
                {viewer.initials}
              </div>
              <div>
                <p className="text-xl font-bold text-evergreen">
                  {viewer.full_name}
                </p>
                <p className="text-sm text-olive">{viewer.email}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-evergreen">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-evergreen">
                  Nomor Telepon
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base"
                />
              </div>

              <div className="rounded-2xl border border-olive/20 bg-cream p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-olive">
                  <IconLock className="h-3.5 w-3.5" />
                  Tanggal Lahir
                </p>
                <p className="mt-1 text-base font-bold text-evergreen">
                  {viewer.birth_date || "—"} ({viewer.age} thn · {viewer.age_tier})
                </p>
              </div>

              <div className="rounded-2xl border border-olive/20 bg-cream p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-olive">
                  <IconShieldCheck className="h-3.5 w-3.5" />
                  Peran Akun
                </p>
                <p className="mt-1 text-base font-bold text-evergreen">
                  {viewer.role}
                </p>
              </div>
            </div>

            {error && <p className="text-sm font-bold text-red-700">{error}</p>}

            <button
              type="submit"
              className="h-12 rounded-full bg-gold px-8 text-base font-bold text-carbon hover:bg-gold-hover"
            >
              Simpan Profil
            </button>
          </form>
        )}
      </div>

      <div className="space-y-4 lg:col-span-5">
        <div className="flex items-center gap-2">
          <IconUser className="h-5 w-5 text-evergreen" />
          <h3 className="text-xl font-bold text-evergreen">
            Ganti Peran Akun
          </h3>
        </div>

        <div className="space-y-2">
          {profiles.map((prof) => {
            const active =
              prof.role === viewer?.role && prof.userId === viewer?.userId;
            return (
              <button
                key={prof.label}
                type="button"
                onClick={() => {
                  onSwitchProfile(prof);
                  setFullName(prof.full_name || "");
                  setPhone(prof.phone || "");
                }}
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-evergreen bg-evergreen text-surface shadow-md"
                    : "border-olive/25 bg-surface text-carbon hover:border-evergreen/45 hover:bg-cream"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold ${
                      active
                        ? "bg-gold text-carbon"
                        : "bg-cream text-evergreen"
                    }`}
                  >
                    {prof.initials}
                  </span>
                  <div>
                    <p className="text-base font-bold">{prof.label}</p>
                    <p
                      className={`text-xs ${
                        active ? "text-cream/80" : "text-olive"
                      }`}
                    >
                      {prof.full_name} {prof.age_tier ? `· ${prof.age_tier}` : ""}
                    </p>
                  </div>
                </div>
                {active && (
                  <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-carbon">
                    Aktif
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
