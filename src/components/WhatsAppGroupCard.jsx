"use client";

import { useState } from "react";
import { Icon } from "./Icon";

export function WhatsAppGroupCard({ groupLink, onRequestJoinClick }) {
  const [roleSim, setRoleSim] = useState(groupLink ? "unlocked" : "locked");
  const [copied, setCopied] = useState(false);

  const isUnlocked = roleSim === "unlocked" && Boolean(groupLink);
  const displayLink = groupLink || "https://chat.whatsapp.com/AksiBacaAngke04";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="rounded-2xl bg-surface-card border border-outline p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Icon name="forum" className="text-primary text-lg" />
          <h2 className="font-headline text-lg font-semibold text-on-surface-card">
            Grup Koordinasi WhatsApp
          </h2>
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Simulasi peran WA">
          <button
            type="button"
            onClick={() => setRoleSim("locked")}
            className={`px-2.5 py-1 rounded-full font-label text-xs font-semibold ${
              roleSim === "locked"
                ? "bg-primary text-on-primary"
                : "bg-surface-elevated border border-outline text-on-surface-secondary"
            }`}
          >
            Tamu
          </button>
          <button
            type="button"
            onClick={() => setRoleSim("unlocked")}
            className={`px-2.5 py-1 rounded-full font-label text-xs font-semibold ${
              roleSim === "unlocked"
                ? "bg-primary text-on-primary"
                : "bg-surface-elevated border border-outline text-on-surface-secondary"
            }`}
          >
            Anggota Disetujui
          </button>
        </div>
      </div>

      {!isUnlocked ? (
        <div className="rounded-xl bg-surface-elevated border border-outline p-4 flex flex-col gap-3">
          <div className="flex items-start gap-2.5">
            <Icon name="lock" className="text-on-surface-secondary text-xl shrink-0" />
            <p className="font-body text-sm text-on-surface-secondary">
              Tautan grup WhatsApp terkunci. Ajukan gabung tim dan tunggu persetujuan Leader
              untuk membuka tautan koordinasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestJoinClick}
            className="w-full px-4 py-2 rounded bg-surface-card border border-outline text-on-surface font-label text-xs font-semibold"
          >
            Ajukan Akses Lewat Formulir Tim
          </button>
        </div>
      ) : (
        <div className="rounded-xl bg-surface-elevated border border-primary p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-xs font-semibold">
              <Icon name="verified" className="text-xs" />
              Akses Terbuka
            </span>
            <span className="font-mono text-xs text-on-surface-secondary">
              REF: AM-2026-041
            </span>
          </div>
          <div className="rounded bg-surface border border-outline p-2.5 flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-on-surface truncate">{displayLink}</span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Salin tautan grup WhatsApp"
              className="p-1.5 rounded hover:bg-surface-card text-primary shrink-0"
            >
              <Icon name={copied ? "check" : "content_copy"} className="text-sm" />
            </button>
          </div>
          <a
            href={displayLink}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
          >
            <Icon name="open_in_new" className="text-sm" />
            <span>Gabung Grup WhatsApp</span>
          </a>
        </div>
      )}

      <div className="rounded-xl bg-warning p-3 flex items-start gap-2">
        <Icon name="info" className="text-on-warning text-sm shrink-0 mt-0.5" />
        <p className="font-body text-sm text-on-warning">
          Percakapan di grup WhatsApp tidak memverifikasi donasi secara otomatis. Semua
          kontribusi tetap diverifikasi melalui sistem AksiMudah.
        </p>
      </div>
    </section>
  );
}
