'use client'; // sent once as code instead of twice in every page

export default function SearchLoading() {
  return (
    <>
      {/* Search hero skeleton */}
      <div className="bg-[var(--color-surface-muted)] border-b border-[var(--color-surface-border)] py-8 sm:py-10">
        <div className="container-remo flex flex-col gap-2">
          <div className="h-[10px] w-28 rounded-full skeleton" />
          <div className="h-[32px] w-64 rounded-[8px] skeleton" />
          <div className="h-[12px] w-20 rounded-full skeleton" />
        </div>
      </div>

      {/* Breadcrumb skeleton */}
      <div className="container-remo pt-4 pb-2 flex items-center gap-2">
        <div className="h-[10px] w-16 rounded-full skeleton" />
        <div className="h-[10px] w-3 rounded-full skeleton" />
        <div className="h-[10px] w-32 rounded-full skeleton" />
      </div>

      {/* Product grid skeleton */}
      <div className="container-remo pt-6 pb-24 md:pb-12">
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
