"use client";

import { useState } from "react";
import { IconAward, IconShieldCheck } from "../../src/components/Icons";
import {
  GUARANTOR_RELATIONS,
  GUARANTOR_RELATION_LABELS,
  QUALIFICATION_STATUS_LABELS,
} from "../../src/services/contracts";
import { formatDateTimeWIB } from "../../src/utils/format";
import { hasActiveQualification } from "../../src/utils/guards";

export default function QualificationView({
  viewer,
  qualifications,
  onSubmitQualification,
  onOpenAuth,
}) {
  const [responsibility, setResponsibility] = useState("");
  const [motivation, setMotivation] = useState("");
  const [guarantorName, setGuarantorName] = useState("");
  const [guarantorPhone, setGuarantorPhone] = useState("");
  const [guarantorRelation, setGuarantorRelation] = useState("orang_tua");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isGuest = !viewer || viewer.role === "guest";
  const viewerAge = typeof viewer?.age === "number" ? viewer.age : null;
  const requiresGuarantor = viewerAge !== null && viewerAge >= 13 && viewerAge < 18;
  const isUnderageBlocked = viewerAge !== null && viewerAge < 13;

  const myHistory = qualifications
    .filter((q) => Number(q.user_id) === Number(viewer?.userId))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const blocked = hasActiveQualification(qualifications, viewer?.userId);
  const isAlreadyLeader =
    viewer?.role === "team_leader" || myHistory.some((q) => q.status === "approved");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (isUnderageBlocked) {
      setError("Minimal usia 13 tahun untuk mengajukan kualifikasi leader.");
      return;
    }
    if (responsibility.trim().length < 10) {
      setError("Jawaban tanggung jawab minimal 10 karakter.");
      return;
    }
    if (motivation.trim().length < 10) {
      setError("Alasan motivasi minimal 10 karakter.");
      return;
    }
    if (requiresGuarantor) {
      if (!guarantorName.trim() || !guarantorPhone.trim() || !guarantorRelation) {
        setError("Usia 13–17 wajib mengisi nama, nomor kontak, dan hubungan penjamin/pendamping.");
        return;
      }
    }

    setSubmitting(true);
    try {
      await onSubmitQualification({
        responsibility_answers: responsibility.trim(),
        motivation_reason: motivation.trim(),
        guarantor_name: guarantorName.trim() || null,
        guarantor_phone: guarantorPhone.trim() || null,
        guarantor_relation: requiresGuarantor ? guarantorRelation : null,
      });
      setResponsibility("");
      setMotivation("");
      setGuarantorName("");
      setGuarantorPhone("");
    } catch (err) {
      setError(err?.message || "Gagal mengirim pengajuan kualifikasi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div>
          <h2 className="text-3xl font-extrabold text-evergreen">
            Ajukan Diri Sebagai Leader
          </h2>
          <p className="mt-2 text-base text-carbon/85">
            Admin meninjau komitmen tanggung jawab, penjamin (usia 13–17), dan dapat menjadwalkan wawancara.
          </p>
        </div>

        <div className="rounded-3xl border border-olive/25 bg-surface p-6 sm:p-8">
          {isGuest ? (
            <div className="space-y-4">
              <p className="text-base text-carbon">
                Masuk terlebih dahulu untuk mengajukan kualifikasi leader.
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="h-12 rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover"
              >
                Masuk / Daftar Akun
              </button>
            </div>
          ) : isAlreadyLeader ? (
            <div className="flex items-start gap-4 rounded-2xl border border-evergreen/25 bg-cream p-6">
              <IconShieldCheck className="mt-1 h-6 w-6 shrink-0 text-evergreen" />
              <p className="text-base font-bold text-evergreen">
                Anda sudah menjadi leader, sehingga tidak bisa mengajukan diri lagi.
              </p>
            </div>
          ) : isUnderageBlocked ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700">
              Minimal usia 13 tahun untuk mengajukan kualifikasi leader.
            </div>
          ) : blocked ? (
            <div className="flex items-start gap-4 rounded-2xl border border-evergreen/25 bg-cream p-6">
              <IconShieldCheck className="mt-1 h-6 w-6 shrink-0 text-evergreen" />
              <div>
                <p className="text-base font-bold text-evergreen">
                  Pengajuan Sedang Diproses
                </p>
                <p className="mt-1 text-base text-carbon/85">
                  Anda masih memiliki pengajuan yang menunggu review atau wawancara.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-evergreen">
                  Komitmen &amp; Tanggung Jawab
                </label>
                <textarea
                  rows={3}
                  value={responsibility}
                  onChange={(e) => setResponsibility(e.target.value)}
                  placeholder="Bagaimana Anda menjaga transparansi dana, kuitansi, dan bukti penyaluran?"
                  className="mt-2 w-full rounded-2xl border border-olive/35 bg-canvas p-4 text-base focus:border-evergreen focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-evergreen">
                  Motivasi Memimpin Kampanye
                </label>
                <textarea
                  rows={3}
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  placeholder="Masalah sosial apa yang ingin Anda bantu dan siapa penerima manfaatnya?"
                  className="mt-2 w-full rounded-2xl border border-olive/35 bg-canvas p-4 text-base focus:border-evergreen focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-olive/25 bg-cream/50 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-evergreen">
                    Data Penjamin / Pendamping {requiresGuarantor ? "(Wajib Usia 13–17)" : "(Opsional)"}
                  </h3>
                  {viewerAge !== null && (
                    <span className="rounded-full bg-surface px-3 py-0.5 text-xs font-bold text-olive">
                      Usia {viewerAge} thn
                    </span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-bold text-carbon">
                    Nama Penjamin
                    <input
                      type="text"
                      required={requiresGuarantor}
                      value={guarantorName}
                      onChange={(e) => setGuarantorName(e.target.value)}
                      placeholder="Nama orang tua / guru pembimbing"
                      className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-surface px-3.5 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-bold text-carbon">
                    Nomor HP / WhatsApp Penjamin
                    <input
                      type="tel"
                      required={requiresGuarantor}
                      value={guarantorPhone}
                      onChange={(e) => setGuarantorPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-surface px-3.5 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-bold text-carbon sm:col-span-2">
                    Hubungan Penjamin
                    <select
                      value={guarantorRelation}
                      onChange={(e) => setGuarantorRelation(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-olive/30 bg-surface px-3.5 text-sm"
                    >
                      {GUARANTOR_RELATIONS.map((rel) => (
                        <option key={rel.value} value={rel.value}>
                          {rel.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {error && <p className="text-sm font-bold text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-8 text-base font-bold text-carbon hover:bg-gold-hover disabled:opacity-60"
              >
                <IconAward className="h-5 w-5" />
                {submitting ? "Mengirim..." : "Kirim Pengajuan"}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="space-y-4 lg:col-span-5">
        <h3 className="text-xl font-bold text-evergreen">Riwayat Pengajuan</h3>
        {myHistory.length === 0 ? (
          <div className="rounded-3xl border border-olive/25 bg-cream p-6 text-base text-carbon/80">
            Belum ada riwayat pengajuan kualifikasi untuk akun ini.
          </div>
        ) : (
          myHistory.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-olive/25 bg-surface p-6 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-olive">Pengajuan #{item.id}</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    item.status === "approved"
                      ? "bg-evergreen text-surface"
                      : "bg-cream text-evergreen"
                  }`}
                >
                  {QUALIFICATION_STATUS_LABELS[item.status] || item.status}
                </span>
              </div>
              <p className="text-base font-semibold text-carbon">{item.motivation_reason}</p>
              {item.guarantor_name && (
                <p className="text-xs text-carbon/80">
                  Penjamin: <strong>{item.guarantor_name}</strong> (
                  {GUARANTOR_RELATION_LABELS[item.guarantor_relation] || item.guarantor_relation} ·{" "}
                  {item.guarantor_phone}) ·{" "}
                  <span className="font-bold text-evergreen">
                    {item.guarantor_confirmed ? "Terkonfirmasi" : "Belum dikonfirmasi"}
                  </span>
                </p>
              )}
              {item.guarantor_note && (
                <p className="text-xs text-olive">Catatan Penjamin: {item.guarantor_note}</p>
              )}
              {item.interview_date && (
                <p className="text-sm font-bold text-evergreen">
                  Wawancara: {formatDateTimeWIB(item.interview_date)}
                </p>
              )}
              {item.verification_note && (
                <p className="rounded-xl bg-canvas p-4 text-sm text-carbon/85">
                  Catatan Admin: {item.verification_note}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
