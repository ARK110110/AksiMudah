"use client";

import { useState } from "react";
import AuthSplitCard from "./AuthSplitCard";
import { IconLock, IconShieldCheck } from "./Icons";

export default function ProfileAuthView({
  viewer,
  onAuthSuccess,
  onLogout,
  onUpdateProfile,
  savingProfile = false,
}) {
  const isGuest = !viewer || viewer.role === "guest";
  const [fullName, setFullName] = useState(viewer?.full_name || "");
  const [phone, setPhone] = useState(viewer?.phone || "");
  const [error, setError] = useState("");

  async function handleSaveProfile(e) {
    e.preventDefault();
    setError("");
    if (fullName.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    try {
      await onUpdateProfile({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
      });
    } catch (err) {
      setError(err?.message || "Gagal memperbarui profil.");
    }
  }

  if (isGuest) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
        <AuthSplitCard initialMode="register" onSuccess={onAuthSuccess} />
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-4 sm:px-6 lg:grid-cols-12 lg:px-8">
      <div className="space-y-6 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-evergreen">
              Profil Akun
            </h2>
            <p className="mt-1 text-sm text-carbon/75">
              Kelola informasi kontak dan pantau status peran akun Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="h-11 rounded-full border-2 border-evergreen/25 bg-surface px-5 text-sm font-bold text-evergreen transition hover:border-evergreen hover:bg-cream"
          >
            Keluar Akun
          </button>
        </div>

        <form
          onSubmit={handleSaveProfile}
          className="space-y-6 rounded-3xl border border-olive/25 bg-surface p-6 shadow-sm sm:p-8"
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
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-evergreen">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-olive/20 bg-cream p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-olive">
                <IconLock className="h-3.5 w-3.5" />
                Tanggal Lahir &amp; Tier Usia
              </p>
              <p className="mt-1 text-base font-bold text-evergreen">
                {viewer.birth_date || "—"} ({viewer.age ?? "—"} thn · {viewer.age_tier || "—"})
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

          {error && (
            <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="h-12 rounded-full bg-gold px-8 text-base font-bold text-carbon transition hover:bg-gold-hover disabled:opacity-60"
          >
            {savingProfile ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </div>

      <div className="space-y-4 lg:col-span-4">
        <div className="rounded-3xl border border-olive/25 bg-evergreen p-6 text-cream shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-gold">
            Batas Kampanye Usia
          </p>
          <h3 className="mt-2 font-display text-xl font-bold text-surface">
            Tier Anda: {viewer.age_tier || "—"}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-cream/85">
            {viewer.age_tier === "<17"
              ? "Akun di bawah 17 tahun dapat membuat kampanye hingga Rp 2.000.000 secara mandiri, atau lebih tinggi dengan pendampingan mentor."
              : "Akun 17+ dapat membuat kampanye hingga Rp 50.000.000 secara mandiri, atau lebih tinggi dengan pendampingan mentor."}
          </p>
        </div>

        <div className="rounded-3xl border border-olive/25 bg-cream p-6 text-carbon">
          <p className="text-sm font-bold text-evergreen">Hak Akses Peran</p>
          <ul className="mt-3 space-y-2 text-sm text-carbon/85">
            <li>• <strong>user</strong>: Gabung tim kampanye, ajukan kualifikasi leader.</li>
            <li>• <strong>team_leader</strong>: Buat &amp; kelola kampanye, verifikasi anggota, kontribusi, &amp; bukti.</li>
            <li>• <strong>admin</strong>: Moderasi kampanye, review leader, kelola kategori.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
