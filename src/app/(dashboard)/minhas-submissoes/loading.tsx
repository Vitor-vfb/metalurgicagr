export default function MinhasContribuicoesLoading() {
  return (
    <div className="w-full max-w-[1800px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="t-skeleton h-7 w-52" />
          <div className="t-skeleton h-4 w-72" />
        </div>
        <div className="t-skeleton h-9 w-40" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="t-skeleton h-24" />
        <div className="t-skeleton h-24" />
        <div className="t-skeleton h-24" />
        <div className="t-skeleton h-24" />
      </div>

      <div className="flex justify-between gap-3">
        <div className="t-skeleton h-9 w-56" />
        <div className="t-skeleton h-9 w-40" />
      </div>

      <div className="t-skeleton h-72 w-full" />
    </div>
  );
}
