'use client'; // sent once as code instead of twice in every page

export default function ProductLoading() {
  return (
    <div className="container-remo py-5 sm:py-8">

      {/* Breadcrumb skeleton */}
      <div className="flex items-center gap-2 mb-5 sm:mb-7">
        {[56, 12, 80, 12, 120].map((w, i) => (
          <div key={i} className="h-[10px] rounded-full skeleton flex-none" style={{ width: w }} />
        ))}
      </div>

      {/* Gallery + Info grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14">

        {/* Gallery skeleton */}
        <div className="flex gap-3">
          {/* Thumbnails */}
          <div className="hidden md:flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-[72px] h-[72px] rounded-[var(--radius-md)] skeleton flex-none" />
            ))}
          </div>
          {/* Main image */}
          <div className="flex-1 aspect-square rounded-[var(--radius-lg)] skeleton" />
        </div>

        {/* Info skeleton */}
        <div className="flex flex-col gap-5">
          <div className="h-[11px] w-24 rounded-full skeleton" />
          <div className="flex flex-col gap-2">
            <div className="h-[26px] w-[85%] rounded-[8px] skeleton" />
            <div className="h-[26px] w-[60%] rounded-[8px] skeleton" />
          </div>
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-4 h-4 rounded-full skeleton" />
            ))}
            <div className="h-[12px] w-12 rounded-full skeleton" />
          </div>
          <div className="h-[36px] w-32 rounded-[8px] skeleton" />
          <div className="flex flex-col gap-2">
            <div className="h-[13px] w-full rounded-full skeleton" />
            <div className="h-[13px] w-[88%] rounded-full skeleton" />
            <div className="h-[13px] w-[72%] rounded-full skeleton" />
          </div>
          <div className="flex gap-3 mt-2">
            <div className="flex-1 h-[52px] rounded-[var(--radius-card)] skeleton" />
            <div className="h-[52px] w-40 rounded-[var(--radius-card)] skeleton" />
          </div>
          <div className="border-t border-[var(--color-surface-border)] pt-5 flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full skeleton flex-none" />
                <div className="h-[11px] rounded-full skeleton" style={{ width: `${60 + i * 10}%` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
