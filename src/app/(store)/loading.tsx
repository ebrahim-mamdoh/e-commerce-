export default function Loading() {
  return (
    <div className="container-page py-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">جارٍ التحميل...</span>
      <div className="h-6 w-48 animate-pulse rounded bg-ink-200/70" />
      <div className="mt-5 h-28 animate-pulse rounded-card bg-ink-200/50" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-card bg-ink-200/50" />
        ))}
      </div>
    </div>
  );
}
