export default function DashboardLoading() {
  return (
    <div className="w-full max-w-[1800px] mx-auto space-y-6">
      <div className="space-y-2">
        <div className="t-skeleton h-7 w-56" />
        <div className="t-skeleton h-4 w-80" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="t-skeleton h-28" />
        <div className="t-skeleton h-28" />
        <div className="t-skeleton h-28" />
      </div>
      <div className="t-skeleton h-80 w-full" />
    </div>
  );
}
