export default function PremiacoesLoading() {
  return (
    <div className="w-full max-w-[1800px] mx-auto space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="t-skeleton h-7 w-64" />
          <div className="t-skeleton h-4 w-80" />
        </div>
        <div className="t-skeleton h-10 w-64" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="t-skeleton h-24" />
        <div className="t-skeleton h-24" />
        <div className="t-skeleton h-24" />
      </div>

      <div className="t-skeleton h-80 w-full" />
      <div className="t-skeleton h-20 w-full" />
    </div>
  );
}
