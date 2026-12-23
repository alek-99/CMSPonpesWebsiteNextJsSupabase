
export default function ProfilLoading() {
  return (
    <div className="animate-pulse space-y-7">

      <div className="space-y-2">
        <div className="h-7 w-48 rounded bg-gray-200" />
        <div className="h-4 w-80 rounded bg-gray-200" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-32 rounded-xl border border-gray-200 bg-white p-5"
          >
            <div className="h-4 w-24 rounded bg-gray-200" />
            <div className="mt-5 h-8 w-12 rounded bg-gray-200" />
          </div>
        ))}
      </div>

      <div className="h-96 rounded-xl border border-gray-200 bg-white" />
    </div>
  );
}
