import Image from "next/image";
import { IconArrowRight, IconHeart } from "@/components/Icons";
import { formatRupiahCompact } from "@/utils/format";

export default function HeroSolarpunk({
  totalVerifiedAmount = 0,
  activeCampaignCount = 0,
  totalMembersCount = 0,
  onExplore,
  onFastDonate,
}) {
  return (
    <section className="relative overflow-hidden border rounded-2xl sm:rounded-none border-olive/20 bg-cream solarpunk-grid h-screen">
      <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-12 mt-12">
        <div className="space-y-6 lg:col-span-7">
          <h1 className="max-w-2xl font-display text-4xl font-bold leading-[1.08] tracking-tight text-evergreen sm:text-5xl lg:text-6xl">
            Bantu sesama{" "}
            <span className="underline decoration-gold decoration-4 underline-offset-8">
              lebih mudah
            </span>{" "}
            dan transparan.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-carbon sm:text-lg">
            Donasi uang, barang, atau tenaga untuk kampanye komunitas dengan laporan bukti
            penyaluran yang jelas.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onFastDonate}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-base font-bold text-carbon shadow-sm transition hover:bg-gold-hover"
            >
              <IconHeart className="h-5 w-5" />
              <span>Donasi Sekarang</span>
            </button>
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-evergreen bg-surface px-6 text-base font-bold text-evergreen transition hover:bg-evergreen hover:text-surface"
            >
              <span>Lihat Kampanye</span>
              <IconArrowRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 sm:max-w-lg sm:gap-6">
            <div>
              <p className="text-xl font-extrabold text-evergreen tabular-num sm:text-2xl">
                {formatRupiahCompact(totalVerifiedAmount)}
              </p>
              <p className="mt-1 text-sm text-olive">Terkumpul</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-evergreen tabular-num sm:text-2xl">
                {activeCampaignCount}
              </p>
              <p className="mt-1 text-sm text-olive">Kampanye aktif</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-evergreen tabular-num sm:text-2xl">
                {totalMembersCount > 0 ? (totalMembersCount - 1) : ""}+
              </p>
              <p className="mt-1 text-sm text-olive">Relawan</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-evergreen/15 bg-surface shadow-lg lg:aspect-[4/4]">
            <Image
              src="/images/hero-donation.jpg"
              alt="Relawan menyerahkan paket sembako kepada penerima manfaat"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
