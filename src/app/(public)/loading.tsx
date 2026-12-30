export default function PublicLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-16"
    >
      <div className="h-[260px] sm:h-[320px] w-full rounded-2xl bg-[#EFE4D3] animate-pulse" />
      <div className="mx-auto mt-10 grid max-w-7xl grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-[#E5D7C1] bg-[#F4EADC] animate-pulse"
          >
            <div className="aspect-square w-full bg-[#EAE0D0]" />
            <div className="p-3.5">
              <div className="h-4 w-24 rounded bg-[#E0D2BC]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
