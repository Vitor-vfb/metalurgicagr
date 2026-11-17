export default function FluxoOsLoading() {
  return (
    <div className="w-full max-w-[1800px] mx-auto space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-48 t-skeleton" />
        <div className="h-4 w-96 t-skeleton" />
      </div>

      <div className="h-24 t-skeleton rounded-2xl" />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="h-80 t-skeleton rounded-2xl" />
        <div className="h-80 t-skeleton rounded-2xl" />
        <div className="h-80 t-skeleton rounded-2xl" />
        <div className="h-80 t-skeleton rounded-2xl" />
      </div>
    </div>
  );
}
