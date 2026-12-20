"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { qualificationService } from "@/services/endpoints";

export default function QualificationsPage() {
  const [responsibilityAnswers, setResponsibilityAnswers] = useState("");
  const [motivationReason, setMotivationReason] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    try {
      await qualificationService.create({
        responsibility_answers: responsibilityAnswers,
        motivation_reason: motivationReason,
      });
      setStatusMsg("Pengajuan kualifikasi leader berhasil dikirim (pending).");
      setResponsibilityAnswers("");
      setMotivationReason("");
    } catch (err) {
      setStatusMsg(err.message || "Gagal mengirim pengajuan (pastikan sudah login).");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="public" />
      <main className="flex-1 py-10 px-4">
        <div className="max-w-2xl mx-auto rounded-2xl bg-surface-elevated border border-outline p-6 flex flex-col gap-5">
          <h1 className="font-headline text-2xl font-bold text-on-surface">
            Pengajuan Kualifikasi Team Leader
          </h1>
          <p className="font-body text-sm text-on-surface-secondary">
            Terhubung ke endpoint <code>/api/leader-qualifications</code> untuk proses kualifikasi
            dan wawancara admin.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold">
                Jawaban Tanggung Jawab &amp; Pengelolaan Dana
              </span>
              <textarea
                rows={4}
                required
                value={responsibilityAnswers}
                onChange={(e) => setResponsibilityAnswers(e.target.value)}
                className="rounded bg-surface border border-outline px-3 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold">Motivasi Memimpin Kampanye</span>
              <textarea
                rows={3}
                required
                value={motivationReason}
                onChange={(e) => setMotivationReason(e.target.value)}
                className="rounded bg-surface border border-outline px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              className="self-start px-5 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
            >
              Kirim Pengajuan
            </button>
            {statusMsg && <p className="text-xs font-label text-primary">{statusMsg}</p>}
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
