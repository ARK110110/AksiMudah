export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-96 animate-pulse rounded-3xl bg-cream" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-80 animate-pulse rounded-3xl bg-surface" />
        ))}
      </div>
    </div>
  );
}
