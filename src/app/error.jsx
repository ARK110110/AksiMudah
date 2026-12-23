"use client";

export default function GlobalError({ error, reset }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4">
      <div className="w-full rounded-3xl border border-olive/30 bg-surface p-8 text-left">
        <p className="text-xs font-bold uppercase tracking-widest text-olive">
          Kesalahan Tampilan
        </p>
        <h2 className="mt-2 text-2xl font-extrabold text-evergreen">
          Terjadi gangguan saat memuat halaman
        </h2>
        <p className="mt-2 text-base text-carbon/85">
          {error?.message || "Silakan coba muat ulang halaman."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 h-12 rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
