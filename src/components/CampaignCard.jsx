"use client";

import Image from "next/image";
import { IconMapPin, IconUsers } from "../../src/components/Icons";
import { CAMPAIGN_STATUS_LABELS } from "../../src/services/contracts";
import { calcProgressPercent, formatRupiah } from "../../src/utils/format";

export default function CampaignCard({
  campaign,
  featured = false,
  onDonate,
  onSelect,
}) {
  const target = Number(campaign.target_amount || 0);
  const collected = Number(
    campaign.live_collected_amount ?? campaign.collected_amount ?? 0
  );
  const pct = calcProgressPercent(collected, target);

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-olive/20 bg-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:border-evergreen/40 hover:shadow-lg 
        
        `}
    >
      <div
        className={`relative overflow-hidden bg-cream 
          aspect-[16/10] w-full"
        }`}
      >
        <Image
          src={campaign.cover_image || "/images/hero-donation.jpg"}
          alt={campaign.title}
          fill
          sizes={"(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          }
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-carbon/45 via-transparent to-transparent"
        />

        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-surface/95 px-3 py-1 text-xs font-bold text-olive backdrop-blur-sm">
            {campaign.category_name || "Komunitas"}
          </span>
          {campaign.status !== "active" && (
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-evergreen shadow-sm">
              {CAMPAIGN_STATUS_LABELS[campaign.status] || campaign.status}
            </span>
          )}
        </div>

        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-carbon/65 px-3 py-1 text-xs font-medium text-surface backdrop-blur-sm">
          <IconMapPin className="h-3.5 w-3.5 text-gold" />
          <span className="truncate">{campaign.location}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {campaign.leader_avatar_url ? (
              <img
                src={campaign.leader_avatar_url}
                alt=""
                className="h-8 w-8 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-extrabold text-evergreen">
                {campaign.leader_initials || "AK"}
              </span>
            )}
            <p className="truncate text-sm font-semibold text-carbon">
              {campaign.leader_name} ·{" "}
              <span className="font-normal text-olive">
                {campaign.beneficiary_name}
              </span>
            </p>
          </div>

          <div>
            <h3
              className={`font-bold leading-snug text-evergreen ${
                featured ? "text-2xl" : "text-xl"
              }`}
            >
              {campaign.title}
            </h3>
            <p className="mt-2 line-clamp-2 text-base leading-relaxed text-carbon/85">
              {campaign.description}
            </p>
          </div>

          <div className="space-y-2 rounded-2xl bg-canvas p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-base font-extrabold text-evergreen tabular-num">
                {formatRupiah(collected)}
              </span>
              <span className="text-xs font-bold text-evergreen tabular-num">
                {pct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-cream">
              <div
                className="h-full rounded-full bg-evergreen transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-olive">
              <span className="tabular-num">Target {formatRupiah(target)}</span>
              <span className="inline-flex items-center gap-1">
                <IconUsers className="h-3.5 w-3.5" />
                {campaign.members_count || 0} relawan
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2">
          <button
            type="button"
            disabled={campaign.status !== "active"}
            onClick={() => onDonate(campaign)}
            className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-gold px-4 text-base font-bold text-carbon transition hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            Donasi
          </button>
          <button
            type="button"
            onClick={() => onSelect(campaign)}
            className="flex h-12 items-center justify-center rounded-2xl border-2 border-evergreen/25 bg-surface px-6 text-base font-bold text-evergreen transition hover:border-evergreen hover:bg-canvas"
          >
            Detail
          </button>
        </div>
      </div>
    </article>
  );
}
