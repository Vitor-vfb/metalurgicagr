export default function RelatosLoading() {
  return (
    <div className="flex-1 min-h-0 flex flex-col space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 shrink-0">
        <div className="space-y-2">
          <div className="t-skeleton h-7 w-48" />
          <div className="t-skeleton h-4 w-72" />
        </div>
        <div className="flex gap-2">
          <div className="t-skeleton h-9 w-36" />
          <div className="t-skeleton h-9 w-52" />
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((col) => (
          <div
            key={col}
            className="bg-[#ECEEEB] border border-gray-200/80 rounded-xl p-3 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-300/60">
              <div className="t-skeleton h-4 w-28" />
              <div className="t-skeleton h-5 w-8" />
            </div>
            <div className="t-skeleton h-28 w-full" />
            <div className="t-skeleton h-28 w-full" />
            <div className="t-skeleton h-28 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
