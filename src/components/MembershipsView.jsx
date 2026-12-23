"use client";

import Image from "next/image";
import { IconLock, IconShieldCheck } from "../../src/components/Icons";
import { calcProgressPercent, formatRupiah } from "../../src/utils/format";

export default function MembershipsView({
  viewer,
  campaigns,
  memberships,
  onSelectCampaign,
  onOpenAuth,
}) {
  const isGuest = !viewer || viewer.role === "guest";

  if (isGuest) {
    return (
      <section className="rounded-3xl border border-olive/25 bg-cream p-8">
        <h2 className="text-2xl font-extrabold text-evergreen">
          Keanggotaan Saya
        </h2>
        <p className="mt-2 max-w-xl text-base text-carbon">
          Masuk untuk melihat kampanye yang Anda ikuti dan membuka tautan grup koordinasi anggota.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-6 h-12 rounded-full bg-gold px-6 text-base font-bold text-carbon hover:bg-gold-hover"
        >
          Masuk / Daftar
        </button>
      </section>
    );
  }

  const myMemberships = memberships.filter((m) => m.user_id === viewer.userId);

  return (
    <div className="w-full justify-center flex my-6">
      <section className="space-y-6 max-w-250 items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-evergreen">
            Keanggotaan Tim Saya
          </h2>
          <p className="mt-2 max-w-2xl text-base text-carbon/85">
            Tautan grup WhatsApp otomatis terbuka setelah pengajuan bergabung disetujui.
          </p>
        </div>

        {myMemberships.length === 0 ? (
          <div className="rounded-3xl border border-olive/25 bg-surface p-8 text-base text-olive">
            Anda belum bergabung dengan kampanye mana pun. Buka detail kampanye untuk mengajukan bergabung.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {myMemberships.map((mem) => {
              const campaign = campaigns.find((c) => c.id === mem.campaign_id);
              const title = campaign?.title || mem.title || `Kampanye #${mem.campaign_id}`;
              const location = campaign?.location || mem.location || "Indonesia";
              const categoryName = campaign?.category_name || "Komunitas";
              const groupLink = mem.group_link || campaign?.group_link || null;
              const collected = Number(
                campaign?.live_collected_amount ?? campaign?.collected_amount ?? 0
              );
              const target = Number(campaign?.target_amount ?? 0);
              const approved = mem.status === "approved";
              const pct = calcProgressPercent(collected, target);

              return (
                <article
                  key={mem.id}
                  className="overflow-hidden rounded-3xl border border-olive/25 bg-surface shadow-sm"
                >
                  <div className="relative h-40 w-full bg-cream">
                    <Image
                      src={campaign?.cover_image || "/images/hero-donation.jpg"}
                      alt={title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <span
                      className={`absolute right-4 top-4 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        approved
                          ? "bg-evergreen text-surface"
                          : "bg-cream text-evergreen"
                      }`}
                    >
                      {approved && <IconShieldCheck className="h-3.5 w-3.5 text-gold" />}
                      {mem.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-4 p-6">
                    <div>
                      <p className="text-xs font-semibold text-olive">
                        {categoryName} · {location}
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-evergreen">
                        {title}
                      </h3>
                    </div>

                    <p className="text-base text-carbon/85">
                      <strong>Rencana kontribusi:</strong> {mem.donation_plan}
                    </p>

                    {target > 0 && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm font-bold text-evergreen tabular-num">
                          <span>{formatRupiah(collected)}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-cream">
                          <div
                            className="h-full rounded-full bg-evergreen"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div
                      className={`flex items-start gap-2 rounded-2xl p-4 text-sm ${
                        approved ? "bg-evergreen-soft text-evergreen" : "bg-cream text-carbon"
                      }`}
                    >
                      <IconLock className="mt-0.5 h-4 w-4 shrink-0" />
                      {approved && groupLink ? (
                        <a
                          href={groupLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all font-bold underline decoration-gold"
                        >
                          {groupLink}
                        </a>
                      ) : approved ? (
                        <span>
                          Keanggotaan disetujui. Leader belum menambahkan tautan grup.
                        </span>
                      ) : (
                        <span>
                          Link grup terkunci hingga pengajuan disetujui leader kampanye.
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectCampaign(
                          campaign || {
                            id: mem.campaign_id,
                            title,
                            location,
                            status: mem.campaign_status || "active",
                          }
                        )
                      }
                      className="h-12 w-full rounded-full border-2 border-evergreen/30 text-base font-bold text-evergreen transition hover:border-evergreen hover:bg-canvas"
                    >
                      Buka Ruang Kampanye
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
