"use client";

import { useEffect } from "react";
import { Loader2, Pencil, Plus, Search, X } from "lucide-react";

export const cx = (...c: (string | false | null | undefined)[]) =>
  c.filter(Boolean).join(" ");

export const field =
  "w-full rounded-md border border-slate-400 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-500 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800";

const variants = {
  primary: "border-emerald-800 bg-emerald-800 text-white hover:bg-emerald-900",
  secondary: "border-slate-400 bg-white text-slate-900 hover:border-slate-900",
};

export function Btn({
  variant = "primary",
  loading,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className
      )}
    >
      {loading && <Loader2 className="h-5 w-5 animate-spin" />}
      {children}
    </button>
  );
}

export function PageHeader({ title, description, action, onAction }: {
  title: string;
  description: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <header className="flex flex-col gap-4 border-b-2 border-slate-900 pb-5 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-serif text-3xl font-bold text-slate-950">{title}</h1>
        <p className="mt-1 max-w-prose text-base text-slate-700">{description}</p>
      </div>
      <Btn onClick={onAction}>
        <Plus className="h-5 w-5" />
        {action}
      </Btn>
    </header>
  );
}

export function SearchBox({ value, onChange, placeholder }: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full md:max-w-sm">
      <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cx(field, "pl-11")}
      />
    </div>
  );
}

export const CardGrid = ({ children }: { children: React.ReactNode }) => (
  <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{children}</ul>
);

export function Card({ media, title, meta, children, actions }: {
  media?: React.ReactNode;
  title: string;
  meta?: React.ReactNode;
  children?: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-300 bg-white transition-colors focus-within:border-emerald-800 hover:border-emerald-800">
      {media}
      <div className="flex-1 space-y-2 p-5">
        <h2 className="break-words font-serif text-xl font-bold text-slate-950">{title}</h2>
        {meta && <div className="text-sm font-medium text-slate-700">{meta}</div>}
        {children && <div className="line-clamp-3 text-base text-slate-700">{children}</div>}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-slate-300 p-4">{actions}</div>
    </li>
  );
}

export const EditButton = ({ onClick }: { onClick: () => void }) => (
  <Btn variant="secondary" onClick={onClick}>
    <Pencil className="h-5 w-5" />
    Edit
  </Btn>
);

export const EmptyState = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-lg border border-dashed border-slate-400 p-12 text-center text-base text-slate-700">
    {children}
  </p>
);

export function Field({ label, htmlFor, children }: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-900">{label}</label>
      {children}
    </div>
  );
}

export function FormModal({ title, error, pending, onClose, onSubmit, children }: {
  title: string;
  error: string;
  pending: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !pending && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending, onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/70 sm:items-center sm:p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
        className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-lg bg-white sm:rounded-lg"
      >
        <div className="flex items-center justify-between border-b border-slate-300 px-5 py-3">
          <h2 className="font-serif text-xl font-bold text-slate-950">{title}</h2>
          <Btn variant="secondary" aria-label="Tutup" disabled={pending} onClick={onClose}>
            <X className="h-5 w-5" />
          </Btn>
        </div>
        <div className="space-y-4 overflow-y-auto p-5">
          {error && (
            <p role="alert" className="rounded-md border-2 border-red-700 p-3 text-sm font-semibold text-red-800">{error}</p>
          )}
          {children}
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-300 p-4">
          <Btn variant="secondary" disabled={pending} onClick={onClose}>Batal</Btn>
          <Btn type="submit" loading={pending}>Simpan</Btn>
        </div>
      </form>
    </div>
  );
}