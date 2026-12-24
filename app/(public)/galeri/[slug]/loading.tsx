export default function GaleriSlugLoading() {
  return (
    <div className="min-h-[60vh] animate-pulse bg-[#F5F2EA] px-5 py-16 md:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-10 w-64 rounded bg-black/10" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded bg-black/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
