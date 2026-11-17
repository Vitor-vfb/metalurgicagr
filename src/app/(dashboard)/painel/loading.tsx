export default function PainelLoading() {
  return (
    <div className="w-full max-w-[1800px] mx-auto space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="t-skeleton h-7 w-48" />
        <div className="flex flex-wrap gap-2.5">
          <div className="t-skeleton h-9 w-52" />
          <div className="t-skeleton h-9 w-36" />
          <div className="t-skeleton h-9 w-36" />
          <div className="t-skeleton h-9 w-36" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((kpi) => (
          <div key={kpi} className="t-skeleton h-28" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="t-skeleton h-[370px] lg:col-span-7" />
        <div className="t-skeleton h-[370px] lg:col-span-5" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="t-skeleton h-[375px]" />
        <div className="t-skeleton h-[375px]" />
        <div className="t-skeleton h-[375px]" />
      </div>

      <div className="t-skeleton h-64 w-full" />
    </div>
  );
}
