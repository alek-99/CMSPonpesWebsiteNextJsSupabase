"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ImageIcon,
  ImagePlus,
  Images,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  X,
} from "lucide-react";
import {
  createAlbum,
  deleteAlbum,
  updateAlbum,
  type GaleriAlbum,
  type GaleriStatus,
} from "@/app/actions/galeri";
import { formatTanggal, getPublicStorageUrl, slugify } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  initialData: GaleriAlbum[];
}

export default function AlbumManager({ initialData }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<GaleriAlbum | null>(null);

  const [judul, setJudul] = useState("");
  const [slug, setSlug] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [tanggalKegiatan, setTanggalKegiatan] = useState("");
  const [status, setStatus] = useState<GaleriStatus>("terbit");
  const [cover, setCover] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return initialData.filter(
      (a) =>
        a.judul.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.deskripsi ?? "").toLowerCase().includes(q)
    );
  }, [initialData, search]);

  const totalFoto = initialData.reduce((sum, a) => sum + (a.foto_count ?? 0), 0);

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function openCreate() {
    setSelected(null);
    setJudul("");
    setSlug("");
    setDeskripsi("");
    setTanggalKegiatan("");
    setStatus("terbit");
    setCover(null);
    setPreview(null);
    setError("");
    setIsDialogOpen(true);
  }

  function openEdit(album: GaleriAlbum) {
    setSelected(album);
    setJudul(album.judul);
    setSlug(album.slug);
    setDeskripsi(album.deskripsi ?? "");
    setTanggalKegiatan(album.tanggal_kegiatan ?? "");
    setStatus(album.status);
    setCover(null);
    setPreview(getPublicStorageUrl(album.cover_key));
    setError("");
    setIsDialogOpen(true);
  }

  function handleCover(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Gunakan gambar JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran cover maksimal 5 MB.");
      return;
    }
    setError("");
    setCover(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!judul.trim()) {
      setError("Judul album wajib diisi.");
      return;
    }

    const formData = new FormData();
    formData.set("judul", judul);
    formData.set("slug", slug || slugify(judul));
    formData.set("deskripsi", deskripsi);
    formData.set("tanggal_kegiatan", tanggalKegiatan);
    formData.set("status", status);
    if (cover) formData.set("cover", cover);

    startTransition(async () => {
      const result = selected
        ? await updateAlbum(selected.id, formData)
        : await createAlbum(formData);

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
            <span className="font-medium text-gray-900">Galeri</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Galeri Album & Foto
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola album dokumentasi kegiatan pondok dan unggah foto ke tiap album.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Album
        </Button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Album</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {initialData.length}
              </h3>
            </div>
            <div className="rounded-lg bg-gray-100 p-3">
              <Images className="h-6 w-6 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Foto</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{totalFoto}</h3>
            </div>
            <div className="rounded-lg bg-blue-50 p-3">
              <ImageIcon className="h-6 w-6 text-blue-700" />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH + GRID */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">Daftar Album</h2>
            <p className="mt-1 text-sm text-gray-500">
              Menampilkan {filteredData.length} dari {initialData.length} album.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Cari judul album..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {filteredData.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-200 py-12 text-center text-sm text-gray-500">
            Belum ada album galeri.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredData.map((album) => {
              const coverUrl = getPublicStorageUrl(album.cover_key);
              return (
                <div
                  key={album.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-md"
                >
                  <div className="relative h-44 w-full bg-gray-100">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={album.judul}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-400">
                        <Images className="h-10 w-10" />
                      </div>
                    )}
                    <span
                      className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        album.status === "terbit"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {album.status}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-semibold text-gray-950">{album.judul}</h3>
                    <p className="mt-1 line-clamp-2 flex-1 text-xs text-gray-500">
                      {album.deskripsi || "Tidak ada deskripsi."}
                    </p>

                    <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {album.tanggal_kegiatan
                          ? formatTanggal(album.tanggal_kegiatan)
                          : "-"}
                      </span>
                      <span className="font-medium text-gray-700">
                        {album.foto_count ?? 0} foto
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
                      <Link
                        href={`/admin/galeri/${album.id}`}
                        className="inline-flex h-8 flex-1 items-center justify-center rounded-md bg-gray-950 px-3 text-xs font-medium text-white hover:bg-gray-800"
                      >
                        <Images className="mr-1.5 h-3.5 w-3.5" />
                        Kelola Foto
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(album)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <DeleteConfirmButton
                        label=""
                        confirmMessage={`Hapus album "${album.judul}" beserta seluruh fotonya?`}
                        onDelete={() => deleteAlbum(album.id)}
                        onSuccess={refreshData}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DIALOG */}
      {isDialogOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isPending) setIsDialogOpen(false);
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-950">
                {selected ? "Edit Album Galeri" : "Tambah Album Galeri"}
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

            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="judul">Judul Album *</Label>
                <Input
                  id="judul"
                  value={judul}
                  onChange={(e) => {
                    const val = e.target.value;
                    setJudul(val);
                    if (!selected) setSlug(slugify(val));
                  }}
                  placeholder="Contoh: Wisuda Santri 2026"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug URL *</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tanggal_kegiatan">Tanggal Kegiatan</Label>
                  <Input
                    id="tanggal_kegiatan"
                    type="date"
                    value={tanggalKegiatan}
                    onChange={(e) => setTanggalKegiatan(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as GaleriStatus)}
                    className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                  >
                    <option value="terbit">Terbit</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deskripsi">Deskripsi</Label>
                <Textarea
                  id="deskripsi"
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cover">Cover Album (JPG/PNG/WebP, maks 5 MB)</Label>
                <label
                  htmlFor="cover"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:bg-gray-50"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>{cover ? cover.name : "Pilih gambar cover..."}</span>
                </label>
                <input
                  id="cover"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleCover(e.target.files?.[0])}
                />
                {preview && (
                  <img
                    src={preview}
                    alt="Preview cover"
                    className="mt-2 h-36 w-full rounded-lg border border-gray-200 object-cover"
                  />
                )}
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
