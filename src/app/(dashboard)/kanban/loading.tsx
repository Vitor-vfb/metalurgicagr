export default function KanbanLoading() {
  return (
    <div className="flex-1 min-h-0 flex flex-col space-y-4">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 shrink-0">
        <div className="space-y-2">
          <div className="t-skeleton h-7 w-44" />
          <div className="t-skeleton h-4 w-72" />
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="t-skeleton h-9 w-36" />
          <div className="t-skeleton h-9 w-56" />
          <div className="t-skeleton h-9 w-28" />
        </div>
      </div>

      <div className="flex-1 min-h-0 flex items-stretch gap-4 overflow-hidden">
        {[1, 2, 3, 4, 5].map((col) => (
          <div
            key={col}
            className="flex-1 min-w-[270px] bg-[#ECEEEB] border border-gray-200/90 rounded-xl p-3 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-300/60">
              <div className="t-skeleton h-4 w-24" />
              <div className="t-skeleton h-5 w-7" />
            </div>
            <div className="t-skeleton h-32 w-full" />
            <div className="t-skeleton h-32 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
