import { Icon } from "./Icon";

export function ErrorRetryBanner({ title, message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-xl bg-error-surface border border-error p-4 flex flex-wrap items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3">
        <Icon name="error" className="text-on-error-surface text-2xl" />
        <div>
          <p className="font-label text-sm font-semibold text-on-error-surface">
            {title}
          </p>
          <p className="font-body text-sm text-on-error-surface">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-error text-on-error font-label text-sm font-semibold"
      >
        <Icon name="refresh" className="text-sm" />
        <span>Coba Lagi</span>
      </button>
    </div>
  );
}

export function ForbiddenCard({ title, message, actionLabel, onAction }) {
  return (
    <section className="rounded-2xl bg-error-surface border border-error p-10 text-center flex flex-col items-center gap-4 max-w-xl mx-auto">
      <span className="w-12 h-12 rounded-full bg-error text-on-error flex items-center justify-center">
        <Icon name="lock" className="text-2xl" />
      </span>
      <h1 className="font-headline text-2xl font-semibold text-on-error-surface">
        {title}
      </h1>
      <p className="font-body text-sm text-on-error-surface">{message}</p>
      <button
        type="button"
        onClick={onAction}
        className="px-5 py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-sm font-semibold"
      >
        {actionLabel}
      </button>
    </section>
  );
}
