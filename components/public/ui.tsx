export const input = "mt-1 w-full rounded border border-[#B9C7C0] bg-white px-3 py-2";
export const tombol = "rounded bg-[#0F3D33] px-5 py-2.5 font-semibold text-white disabled:opacity-50";

export function Halaman({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="mb-8 font-[family-name:var(--font-amiri)] text-4xl font-bold text-[#0F3D33]">{judul}</h1>
      {children}
    </div>
  );
}

export function Isian({ label, name, type = "text", required = true }:
  { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {type === "area"
        ? <textarea name={name} required={required} rows={4} maxLength={2000} className={input} />
        : <input name={name} type={type} required={required} maxLength={150} className={input} />}
    </label>
  );
}
