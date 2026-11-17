export default function AdminLoading() {
  return (
    <div className="w-full max-w-[1800px] mx-auto space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="t-skeleton h-8 w-44" />
          <div className="t-skeleton h-4 w-80" />
        </div>
        <div className="t-skeleton h-10 w-72" />
      </div>

      <div className="t-skeleton h-24 w-full" />

      <div className="space-y-3">
        <div className="t-skeleton h-16 w-full" />
        <div className="t-skeleton h-16 w-full" />
        <div className="t-skeleton h-16 w-full" />
        <div className="t-skeleton h-16 w-full" />
      </div>
    </div>
  );
}
