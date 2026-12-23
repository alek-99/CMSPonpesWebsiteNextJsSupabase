"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Save, Search, Tags, X } from "lucide-react";
import {
  createTag,
  deleteTag,
  updateTag,
  type BeritaTag,
} from "@/app/actions/berita-tag";
import { slugify } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface TagWithCount extends BeritaTag {
  berita_count: number;
}

interface Props {
  initialData: TagWithCount[];
}

export default function TagManager({ initialData }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<TagWithCount | null>(null);

  const [namaTag, setNamaTag] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return initialData.filter(
      (item) =>
        item.nama_tag.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
    );
  }, [initialData, search]);

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function openCreate() {
    setSelected(null);
    setNamaTag("");
    setSlug("");
    setError("");
    setIsDialogOpen(true);
  }

  function openEdit(item: TagWithCount) {
    setSelected(item);
    setNamaTag(item.nama_tag);
    setSlug(item.slug);
    setError("");
    setIsDialogOpen(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!namaTag.trim()) {
      setError("Nama tag wajib diisi.");
      return;
    }

    const formData = new FormData();
    formData.set("nama_tag", namaTag);
    formData.set("slug", slug || slugify(namaTag));

    startTransition(async () => {
      const result = selected
        ? await updateTag(selected.id, formData)
        : await createTag(formData);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setIsDialogOpen(false);
      refreshData();
    });
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-medium text-gray-900">Tag Berita</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Tag Berita
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola label tag untuk pengelompokan artikel dan berita.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Tag
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Tag</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {initialData.length}
              </h3>
            </div>
            <div className="rounded-lg bg-gray-100 p-3">
              <Tags className="h-6 w-6 text-gray-700" />
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">Daftar Tag Berita</h2>
            <p className="mt-1 text-sm text-gray-500">
              Menampilkan {filteredData.length} dari {initialData.length} tag.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Cari nama tag atau slug..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3.5">Nama Tag</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Jumlah Berita</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-gray-500">
                    Belum ada data tag berita.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-4 font-medium text-gray-950">
                      #{item.nama_tag}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-600">
                      {item.slug}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {item.berita_count} artikel
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(item)}
                        >
                          <Pencil className="mr-1.5 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <DeleteConfirmButton
                          confirmMessage={`Hapus tag "${item.nama_tag}"? Relasi tag pada berita terkait juga akan dihapus.`}
                          onDelete={() => deleteTag(item.id)}
                          onSuccess={refreshData}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isDialogOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isPending) {
              setIsDialogOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-950">
                {selected ? "Edit Tag Berita" : "Tambah Tag Berita"}
              </h3>
              <button
                type="button"
                disabled={isPending}
                onClick={() => setIsDialogOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="nama_tag">Nama Tag *</Label>
                <Input
                  id="nama_tag"
                  value={namaTag}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNamaTag(val);
                    if (!selected) {
                      setSlug(slugify(val));
                    }
                  }}
                  placeholder="Contoh: Ramadhan"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug URL *</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  placeholder="ramadhan"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => setIsDialogOpen(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-gray-950 text-white hover:bg-gray-800"
                >
                  {isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Simpan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
