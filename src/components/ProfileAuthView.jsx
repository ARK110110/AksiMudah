"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconEditImage, IconLock, IconShieldCheck } from "./Icons";
import Modal from "./Modal";
import { uploadAvatar } from "../services/cloudinary";
import { validateProofFile } from "../utils/guards";

export default function ProfileAuthView({
  viewer,
  onLogin,
  onRegister,
  onUpdateProfile,
  onChangePassword,
  onLogout,
  onOpenQualification,
}) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState(viewer?.full_name || "");
  const [phone, setPhone] = useState(viewer?.phone || "");
  const [avatarUrl, setAvatarUrl] = useState(viewer?.avatar_url || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [passwordForm, setPasswordForm] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("2008-05-15");
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Foto baru diunggah saat "Simpan Profil", supaya pilihan yang batal tidak menumpuk di Cloudinary.
  function handleAvatarFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const invalid = validateProofFile(file);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    setAvatarFile(file);
    setAvatarUrl(URL.createObjectURL(file));
    setStatusMsg("Foto dipilih. Klik Simpan Profil untuk menerapkan.");
  }

  function handleRemoveAvatar() {
    setAvatarFile(null);
    setAvatarUrl("");
    setStatusMsg("Foto akan dihapus setelah Anda klik Simpan Profil.");
  }

  useEffect(() => {
    if (!avatarUrl.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(avatarUrl);
  }, [avatarUrl]);

  const passwordMismatch =
    passwordForm.confirm !== "" && passwordForm.next !== passwordForm.confirm;
  const passwordReady =
    passwordForm.current !== "" &&
    passwordForm.next.length >= 8 &&
    passwordForm.next === passwordForm.confirm;

  function closePasswordModal() {
    if (changingPassword) return;
    setPasswordOpen(false);
    setPasswordForm({ current: "", next: "", confirm: "" });
    setPasswordError("");
    setShowPassword(false);
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    if (!passwordReady) return;
    setChangingPassword(true);
    setPasswordError("");
    try {
      await onChangePassword({
        current_password: passwordForm.current,
        new_password: passwordForm.next,
      });
      setPasswordOpen(false);
      setPasswordForm({ current: "", next: "", confirm: "" });
      setShowPassword(false);
      setStatusMsg("Password berhasil diubah.");
    } catch (err) {
      setPasswordError(err?.message || "Gagal mengubah password.");
    } finally {
      setChangingPassword(false);
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    setBusy(true);
    try {
      if (mode === "login") {
        await onLogin({ email, password });
        setStatusMsg("Berhasil masuk ke akun.");
      } else {
        await onRegister({
          full_name: fullName,
          email,
          phone,
          password,
          birth_date: birthDate,
        });
        setStatusMsg("Akun berhasil dibuat.");
      }
      setPassword("");
    } catch (err) {
      setError(err?.message || "Autentikasi gagal.");
    } finally {
      setBusy(false);
    }
  }

  async function handleProfileSave(e) {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    setBusy(true);
    try {
      const payload = { full_name: fullName, phone };
      if (avatarFile) {
        payload.avatar_url = await uploadAvatar(avatarFile, viewer.userId);
      } else if (!avatarUrl && viewer.avatar_url) {
        payload.avatar_url = null;
      }
      await onUpdateProfile(payload);
      if (payload.avatar_url) setAvatarUrl(payload.avatar_url);
      setAvatarFile(null);
      setStatusMsg("Profil berhasil disimpan.");
    } catch (err) {
      setError(err?.message || "Gagal menyimpan profil.");
    } finally {
      setBusy(false);
    }
  }

  if (viewer && viewer.role !== "guest") {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-olive/20 bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-olive/15 pb-6">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={viewer.full_name || "Foto profil"}
                    className="h-16 w-16 rounded-2xl border border-olive/25 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-evergreen text-xl font-extrabold text-cream">
                    {viewer.initials}
                  </div>
                )}

                <label
                  title="Ganti foto profil"
                  aria-label="Ganti foto profil"
                  className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-surface bg-gold text-carbon shadow-sm transition hover:bg-gold-hover"
                >
                  <IconEditImage className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy}
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <h1 className="font-display text-2xl font-extrabold text-evergreen">
                  {viewer.full_name}
                </h1>
                <p className="text-sm text-olive">{viewer.email}</p>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    disabled={busy}
                    className="mt-1 text-xs font-bold text-red-700 underline"
                  >
                    Hapus foto
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenQualification}
                className="rounded-full border border-evergreen/25 bg-cream px-4 py-2 text-xs font-bold text-evergreen hover:bg-evergreen-soft"
              >
                Status Kualifikasi
              </button>
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="rounded-full border border-olive/30 px-4 py-2 text-xs font-bold text-carbon hover:bg-cream"
              >
                Keluar
              </button>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-evergreen">Nama Lengkap</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-evergreen">Email</label>
              <input
                type="email"
                disabled
                value={viewer.email}
                className="mt-2 h-12 w-full rounded-2xl border border-olive/20 bg-cream/70 px-4 text-base text-olive"
              />
            </div>

            <div>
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

            <div>
              <p className="text-sm font-bold text-evergreen">Password</p>
              <div className="mt-2 flex h-12 items-center justify-between gap-3 rounded-2xl border border-olive/35 bg-canvas pl-4 pr-1.5">
                <span aria-hidden="true" className="tracking-widest text-olive">
                  ••••••••
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStatusMsg("");
                    setPasswordOpen(true);
                  }}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-evergreen px-4 text-sm font-bold text-surface"
                >
                  <IconLock className="h-4 w-4" />
                  Ubah password
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-olive/20 bg-cream/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-olive">
                <IconLock className="h-3.5 w-3.5" /> Tanggal Lahir
              </p>
              <p className="mt-1 text-base font-extrabold text-evergreen">{viewer.birth_date || "-"}</p>
            </div>

            <div className="rounded-2xl border border-olive/20 bg-cream/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-olive">
                <IconShieldCheck className="h-3.5 w-3.5" /> Role
              </p>
              <p className="mt-1 text-base font-extrabold text-evergreen">{viewer.role}</p>
            </div>

            {error && (
              <p className="sm:col-span-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}
            {statusMsg && (
              <p className="sm:col-span-2 rounded-xl bg-evergreen-soft px-4 py-3 text-sm font-semibold text-evergreen">
                {statusMsg}
              </p>
            )}

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-gold px-7 py-3 text-sm font-extrabold text-carbon hover:bg-gold-hover disabled:opacity-60"
              >
                {busy ? "Menyimpan..." : "Simpan Profil"}
              </button>
            </div>
          </form>
        </div>

        {passwordOpen && (
          <Modal title="Ubah password" onClose={closePasswordModal}>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {[
                { key: "current", label: "Password saat ini", auto: "current-password" },
                {
                  key: "next",
                  label: "Password baru",
                  auto: "new-password",
                  hint: "Minimal 8 karakter.",
                },
                { key: "confirm", label: "Ulangi password baru", auto: "new-password" },
              ].map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={`password-${field.key}`}
                    className="block text-sm font-bold text-evergreen"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`password-${field.key}`}
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={field.key === "current" ? undefined : 8}
                    maxLength={100}
                    autoComplete={field.auto}
                    value={passwordForm[field.key]}
                    onChange={(e) => {
                      setPasswordError("");
                      setPasswordForm((f) => ({ ...f, [field.key]: e.target.value }));
                    }}
                    className="mt-1.5 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
                  />
                  {field.hint && <p className="mt-1.5 text-xs text-olive">{field.hint}</p>}
                  {field.key === "confirm" && passwordMismatch && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-red-700">
                      Belum sama dengan password baru.
                    </p>
                  )}
                </div>
              ))}

              <label className="flex items-center gap-2 text-sm text-carbon">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                Tampilkan password
              </label>

              {passwordError && (
                <p role="alert" className="text-sm font-semibold text-red-700">
                  {passwordError}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closePasswordModal}
                  disabled={changingPassword}
                  className="h-10 rounded-full border border-olive/40 px-4 text-sm font-bold text-carbon"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!passwordReady || changingPassword}
                  className="h-10 rounded-full bg-gold px-5 text-sm font-extrabold text-carbon disabled:opacity-50"
                >
                  {changingPassword ? "Menyimpan..." : "Simpan password"}
                </button>
              </div>
            </form>
          </Modal>
        )}

        {confirmLogout && (
          <Modal title="Keluar dari akun?" onClose={() => setConfirmLogout(false)}>
            <p className="text-base text-carbon">Anda perlu masuk lagi untuk mengelola akun.</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="h-10 rounded-full border border-olive/40 px-4 text-sm font-bold text-carbon"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="h-10 rounded-full bg-evergreen px-4 text-sm font-bold text-surface"
              >
                Keluar
              </button>
            </div>
          </Modal>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-olive/20 bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex rounded-full bg-cream p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex-1 rounded-full py-2.5 text-sm font-bold transition ${
              mode === "login" ? "bg-evergreen text-cream" : "text-evergreen"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex-1 rounded-full py-2.5 text-sm font-bold transition ${
              mode === "register" ? "bg-evergreen text-cream" : "text-evergreen"
            }`}
          >
            Daftar Akun
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-sm font-bold text-evergreen">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="mt-1.5 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-bold text-evergreen">Tanggal Lahir</label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="mt-1.5 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-evergreen">No. Telepon</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    className="mt-1.5 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-bold text-evergreen">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@gmail.com"
              className="mt-1.5 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-evergreen">Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="mt-1.5 h-12 w-full rounded-2xl border border-olive/35 bg-canvas px-4 text-base focus:border-evergreen focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
          {statusMsg && (
            <p className="rounded-xl bg-evergreen-soft px-4 py-3 text-sm font-semibold text-evergreen">
              {statusMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-gold py-3.5 text-sm font-extrabold text-carbon hover:bg-gold-hover disabled:opacity-60"
          >
            {busy ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar Sekarang"}
          </button>
        </form>
      </div>
    </section>
  );
}
