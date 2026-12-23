export default function PeriodeLoading() {
  return (
    <div className="animate-pulse space-y-7">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded bg-gray-200" />
        <div className="h-4 w-80 rounded bg-gray-200" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-28 rounded-xl border border-gray-200 bg-white" />
        <div className="h-28 rounded-xl border border-gray-200 bg-white" />
      </div>
      <div className="h-80 rounded-xl border border-gray-200 bg-white" />
    </div>
  );
}
