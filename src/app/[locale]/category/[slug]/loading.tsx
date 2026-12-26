'use client'; // sent once as code instead of twice in every page

export default function CategoryLoading() {
  return (
    <>
      {/* Hero skeleton */}
      <div className="skeleton w-full" style={{ minHeight: 'clamp(280px, 38vw, 440px)' }} />

      {/* Breadcrumb skeleton */}
      <div className="container-remo pt-4 pb-2 flex items-center gap-2">
        <div className="h-[10px] w-16 rounded-full skeleton" />
        <div className="h-[10px] w-3 rounded-full skeleton" />
        <div className="h-[10px] w-28 rounded-full skeleton" />
      </div>

      {/* Pills skeleton */}
      <div className="border-b border-[var(--color-surface-border)] bg-white py-4 px-6 flex gap-2">
        {[80, 100, 72, 90, 64].map(w => (
          <div key={w} className="h-8 rounded-full skeleton flex-none" style={{ width: w }} />
        ))}
      </div>

      {/* Filter bar skeleton */}
      <div className="sticky top-[60px] z-30 bg-white/95 border-b border-[var(--color-surface-border)]">
        <div className="container-remo py-3 flex gap-2">
          {[100, 72, 80, 80].map((w, i) => (
            <div key={i} className="h-10 rounded-full skeleton flex-none" style={{ width: w }} />
          ))}
        </div>
      </div>

      {/* Product grid skeleton */}
      <div className="container-remo pt-8 pb-24 md:pb-12">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-5 sm:gap-y-12 md:gap-x-6">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[3/4] w-full rounded-[var(--radius-lg)] skeleton" />
              <div className="pt-3 flex flex-col gap-2">
                <div className="h-[8px] w-[35%] rounded-full skeleton" />
                <div className="h-[11px] w-[88%] rounded-full skeleton" />
                <div className="h-[11px] w-[60%] rounded-full skeleton" />
                <div className="h-[13px] w-[42%] rounded-full skeleton mt-0.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
