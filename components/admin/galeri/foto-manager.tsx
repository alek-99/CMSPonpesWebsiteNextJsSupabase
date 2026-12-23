"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Save,
  X,
} from "lucide-react";
import {
  createFoto,
  deleteFoto,
  updateFoto,
  type GaleriAlbum,
  type GaleriFoto,
  type GaleriStatus,
} from "@/app/actions/galeri";
import { getPublicStorageUrl } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  album: GaleriAlbum;
  initialFotos: GaleriFoto[];
}

export default function FotoManager({ album, initialFotos }: Props) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<GaleriFoto | null>(null);

  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [altText, setAltText] = useState("");
  const [urutan, setUrutan] = useState("0");
  const [status, setStatus] = useState<GaleriStatus>("terbit");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function openCreate() {
    setSelected(null);
    setJudul("");
    setDeskripsi("");
    setAltText("");
    setUrutan(String(initialFotos.length + 1));
    setStatus("terbit");
    setFile(null);
    setPreview(null);
    setError("");
    setIsDialogOpen(true);
  }

  function openEdit(foto: GaleriFoto) {
    setSelected(foto);
    setJudul(foto.judul ?? "");
    setDeskripsi(foto.deskripsi ?? "");
    setAltText(foto.alt_text ?? "");
    setUrutan(String(foto.urutan));
    setStatus(foto.status);
    setFile(null);
    setPreview(getPublicStorageUrl(foto.object_key));
    setError("");
    setIsDialogOpen(true);
  }

  function handleFile(selectedFile: File | undefined) {
    if (!selectedFile) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
      setError("Gunakan gambar JPG, PNG, atau WebP.");
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
      return;
    }
    setError("");
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!selected && !file) {
      setError("File foto wajib dipilih.");
      return;
    }

    const formData = new FormData();
    formData.set("judul", judul);
    formData.set("deskripsi", deskripsi);
    formData.set("alt_text", altText);
    formData.set("urutan", urutan || "0");
    formData.set("status", status);
    if (file) formData.set("foto", file);

    startTransition(async () => {
      const result = selected
        ? await updateFoto(selected.id, album.id, formData)
        : await createFoto(album.id, formData);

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
          <Link
            href="/admin/galeri"
            className="mb-3 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Album
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Foto Album: {album.judul}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Total {initialFotos.length} foto di dalam album ini.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Unggah Foto
        </Button>
      </div>

      {initialFotos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-500">
          Belum ada foto di album ini. Klik &quot;Unggah Foto&quot; untuk menambahkan.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {initialFotos.map((foto) => {
            const url = getPublicStorageUrl(foto.object_key);
            return (
              <div
                key={foto.id}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="relative h-48 bg-gray-100">
                  {url && (
                    <img
                      src={url}
                      alt={foto.alt_text || foto.judul || "Foto galeri"}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-medium text-white">
                    Urutan #{foto.urutan}
                  </span>
                  <span
                    className={`absolute right-2.5 top-2.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                      foto.status === "terbit"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {foto.status}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="font-medium text-gray-950">
                    {foto.judul || "Tanpa Judul"}
                  </p>
                  <p className="mt-1 line-clamp-2 flex-1 text-xs text-gray-500">
                    {foto.deskripsi || "-"}
                  </p>
                  <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(foto)}
                    >
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <DeleteConfirmButton
                      confirmMessage="Hapus foto ini dari album dan storage?"
                      onDelete={() => deleteFoto(foto.id, album.id)}
                      onSuccess={refreshData}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isDialogOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isPending) setIsDialogOpen(false);
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-950">
                {selected ? "Edit Foto Galeri" : "Unggah Foto Baru"}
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
                <Label htmlFor="foto">
                  File Foto {selected ? "(Opsional jika tidak diganti)" : "*"}
                </Label>
                <label
                  htmlFor="foto"
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:bg-gray-50"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>{file ? file.name : "Pilih foto (JPG/PNG/WebP, maks 5 MB)"}</span>
                </label>
                <input
                  id="foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                {preview && (
                  <img
                    src={preview}
                    alt="Preview foto"
                    className="mt-2 h-40 w-full rounded-lg border border-gray-200 object-cover"
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="judul">Judul Foto</Label>
                <Input
                  id="judul"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Suasana Pengajian Kitab"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="urutan">Urutan Tampil</Label>
                  <Input
                    id="urutan"
                    type="number"
                    value={urutan}
                    onChange={(e) => setUrutan(e.target.value)}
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
                <Label htmlFor="alt_text">Alt Text</Label>
                <Input
                  id="alt_text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Deskripsi singkat foto"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deskripsi">Deskripsi</Label>
                <Textarea
                  id="deskripsi"
                  rows={2}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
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
