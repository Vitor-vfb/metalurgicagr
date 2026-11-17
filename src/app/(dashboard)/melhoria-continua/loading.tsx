export default function MelhoriaContinuaLoading() {
  return (
    <div className="w-full max-w-[1800px] mx-auto space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-56 t-skeleton" />
        <div className="h-4 w-96 t-skeleton" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-24 t-skeleton rounded-xl" />
        <div className="h-24 t-skeleton rounded-xl" />
        <div className="h-24 t-skeleton rounded-xl" />
        <div className="h-24 t-skeleton rounded-xl" />
      </div>

      <div className="h-80 t-skeleton rounded-2xl" />
    </div>
  );
}
