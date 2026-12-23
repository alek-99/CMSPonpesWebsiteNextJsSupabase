export default function PendaftarDetailLoading() {
  return (
    <div className="animate-pulse space-y-7">
      <div className="space-y-2">
        <div className="h-4 w-40 rounded bg-gray-200" />
        <div className="h-7 w-64 rounded bg-gray-200" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-96 rounded-xl border border-gray-200 bg-white lg:col-span-2" />
        <div className="h-96 rounded-xl border border-gray-200 bg-white" />
      </div>
    </div>
  );
}
