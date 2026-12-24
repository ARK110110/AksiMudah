import { IconBrandMarkWhite } from "../../src/components/Icons";

export default function Footer({ role, onSelectTab, onFastDonate }) {
  return (
    <footer className="border-t border-cream/20 bg-evergreen text-cream">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <div className="flex items-center gap-2">
              <IconBrandMarkWhite className="h-8 w-8" />
              <span className="text-lg font-extrabold text-surface">Aksi<span className="text-[#F4BB35]">Mudah</span></span>
            </div>
            <p className="max-w-sm text-base leading-relaxed text-cream/80">
              Platform donasi dan aksi komunitas yang mudah digunakan dengan bukti penyaluran
              terbuka.
            </p>
            <button
              type="button"
              onClick={onFastDonate}
              className="inline-flex h-12 items-center rounded-full bg-gold px-6 text-base font-bold text-carbon transition hover:bg-gold-hover"
            >
              Donasi Cepat
            </button>
          </div>

          <div className="space-y-4 md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-widest text-gold">
              Menu
            </p>
            <ul className="space-y-2 text-base">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab("catalog")}
                  className="text-cream/85 transition hover:text-gold"
                >
                  Kampanye
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab("memberships")}
                  className="text-cream/85 transition hover:text-gold"
                >
                  Keanggotaan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab("qualification")}
                  className="text-cream/85 transition hover:text-gold"
                >
                  Jadi Leader
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-4 md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-widest text-gold">
              Akun
            </p>
            <ul className="space-y-2 text-base">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab("profile")}
                  className="text-cream/85 transition hover:text-gold"
                >
                  Masuk / Profil
                </button>
              </li>
              {(role === "admin" || role === "team_leader") && (
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab("dashboard")}
                  className="text-cream/85 transition hover:text-gold"
                >
                  Dashboard
                </button>
              </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-cream/15 pt-6 text-sm text-cream/70">
          © 2026 AksiMudah.
        </div>
      </div>
    </footer>
  );
}
