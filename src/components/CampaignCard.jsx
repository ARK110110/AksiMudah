import Link from "next/link";
import { Icon } from "./Icon";
import { calcVerifiedPercent, formatRupiah, getProgressWidthClass } from "@/lib/formatters";

export function CampaignCard({ campaign, ctaLabel = "Lihat Detail" }) {
  const percent = calcVerifiedPercent(campaign.collected_amount, campaign.target_amount);
  const widthClass = getProgressWidthClass(percent);

  return (
    <article className="rounded-xl bg-surface-card border border-outline p-6 flex flex-col justify-between gap-5 h-full">
      <div className="flex flex-col gap-4">
        <img
          src={campaign.image_url}
          alt={campaign.title}
          className="w-full h-44 object-cover rounded-lg"
        />
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-surface-elevated border border-outline font-label text-xs font-semibold text-on-surface-secondary">
            {campaign.category_name}
          </span>
          {Boolean(campaign.needs_mentoring) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning text-on-warning font-label text-xs font-semibold">
              <Icon name="info" className="text-xs" />
              Butuh Pendampingan
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-lg font-semibold text-on-surface-card">
            {campaign.title}
          </h2>
          <p className="font-body text-sm text-on-surface-secondary">
            Penerima: {campaign.beneficiary_name}
          </p>
          <p className="font-body text-sm text-on-surface-secondary flex items-center gap-1">
            <Icon name="location_on" className="text-sm" />
            {campaign.location}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-on-surface-secondary">
              Dana Terverifikasi
            </span>
            <span className="font-mono text-xs font-medium text-on-surface-card tabular-nums">
              {percent}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-elevated border border-outline overflow-hidden">
            <div className={`h-full bg-primary rounded-full ${widthClass}`} />
          </div>
          <p className="font-mono text-xs font-medium text-on-surface-card tabular-nums">
            {formatRupiah(campaign.collected_amount)} / {formatRupiah(campaign.target_amount)}
          </p>
        </div>
        <Link
          href={`/campaigns/${campaign.id}`}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold transition-colors"
        >
          <span>{ctaLabel}</span>
        </Link>
      </div>
    </article>
  );
}

export function CampaignCardSkeleton() {
  return (
    <div className="rounded-xl bg-surface-card border border-outline p-6 flex flex-col gap-4 animate-pulse">
      <div className="w-full h-44 rounded-lg bg-outline" />
      <div className="w-28 h-6 rounded-full bg-outline" />
      <div className="w-3/4 h-6 rounded bg-outline" />
      <div className="w-1/2 h-4 rounded bg-outline" />
      <div className="w-full h-2 rounded-full bg-outline" />
      <div className="w-full h-10 rounded bg-outline" />
    </div>
  );
}
