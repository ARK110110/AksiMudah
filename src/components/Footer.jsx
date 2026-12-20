import { Icon } from "./Icon";

export function Footer() {
  return (
    <footer className="bg-surface-elevated border-t border-outline py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Icon name="volunteer_activism" className="text-primary text-lg" />
          <span className="font-headline text-sm font-semibold text-on-surface">
            AksiMudah Indonesia
          </span>
        </div>
        <p className="font-body text-sm text-on-surface-muted">
          Platform kepemimpinan pemuda &amp; aksi sosial terverifikasi.
        </p>
      </div>
    </footer>
  );
}
