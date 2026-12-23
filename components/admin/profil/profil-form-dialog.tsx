
"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import {
  ImagePlus,
  Loader2,
  Save,
  X,
} from "lucide-react";

import {
  createProfil,
  updateProfil,
  type ProfilPonpes,
  type JenisProfil,
} from "@/app/actions/profile-ponpes";

import { createClient } from "@/lib/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  profil?: ProfilPonpes | null;
}

const jenisOptions: {
  value: JenisProfil;
  label: string;
}[] = [
  { value: "sejarah", label: "Sejarah Pondok" },
  { value: "visi", label: "Visi" },
  { value: "misi", label: "Misi" },
  { value: "sambutan", label: "Sambutan Pimpinan" },
  { value: "identitas", label: "Identitas Pondok" },
];

export default function ProfilFormDialog({
  open,
  onClose,
  onSuccess,
  profil,
}: Props) {
  const [isPending, startTransition] = useTransition();

  const [jenis, setJenis] = useState<JenisProfil>("sejarah");
  const [judul, setJudul] = useState("");
  const [konten, setKonten] = useState("");
  const [gambar, setGambar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  const isEdit = Boolean(profil);

  useEffect(() => {
    if (!open) return;

    setJenis(profil?.jenis ?? "sejarah");
    setJudul(profil?.judul ?? "");
    setKonten(profil?.konten ?? "");
    setGambar(null);
    setError("");

    if (profil?.gambar_key) {
      const supabase = createClient();

      const { data } = supabase.storage
        .from("mansyaul-huda-public")
        .getPublicUrl(profil.gambar_key);

      setPreview(data.publicUrl);
    } else {
      setPreview(null);
    }
  }, [open, profil]);

  if (!open) return null;

  function handleImage(file: File | undefined) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Gunakan gambar JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setError("");
    setGambar(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!judul.trim() || !konten.trim()) {
      setError("Judul dan konten wajib diisi.");
      return;
    }

    const formData = new FormData();

    formData.set("jenis", jenis);
    formData.set("judul", judul);
    formData.set("konten", konten);

    if (gambar) {
      formData.set("gambar", gambar);
    } else {
      formData.set("gambar", new File([], ""));
    }

    startTransition(async () => {
      const result = isEdit && profil
        ? await updateProfil(profil.id, formData)
        : await createProfil(formData);

      if (!result.success) {
        setError(result.message);
        return;
      }

      onSuccess();
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isPending) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEdit ? "Edit Profil Pondok" : "Tambah Profil Pondok"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Lengkapi informasi profil Pondok Pesantren Mansyaul Huda.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto p-6"
        >
          <div className="space-y-2">
            <Label htmlFor="jenis">Jenis Profil</Label>

            <select
              id="jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value as JenisProfil)}
              disabled={isPending}
              className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
            >
              {jenisOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="judul">Judul Profil</Label>

            <Input
              id="judul"
              placeholder="Contoh: Sejarah Pondok Pesantren"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              maxLength={200}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="konten">Konten Profil</Label>

            <Textarea
              id="konten"
              placeholder="Tuliskan informasi profil pondok pesantren..."
              value={konten}
              onChange={(e) => setKonten(e.target.value)}
              disabled={isPending}
              rows={10}
              className="min-h-[220px] resize-y"
            />

            <p className="text-xs text-gray-500">
              Tuliskan konten profil secara lengkap dan jelas.
            </p>
          </div>

          {/* IMAGE UPLOAD */}
          <div className="space-y-3">
            <Label>Gambar Profil</Label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 px-6 py-8 transition hover:border-gray-700 hover:bg-gray-50">
              <ImagePlus size={30} className="mb-3 text-gray-500" />

              <span className="text-sm font-semibold text-gray-800">
                Klik untuk memilih gambar
              </span>

              <span className="mt-1 text-xs text-gray-500">
                JPG, PNG, WebP (maksimal 5 MB)
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={isPending}
                onChange={(e) => handleImage(e.target.files?.[0])}
              />
            </label>

            {preview && (
              <div className="relative overflow-hidden rounded-lg border border-gray-200">
                <div className="relative aspect-video w-full">
                  <Image
                    src={preview}
                    alt="Preview gambar profil"
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 700px"
                  />
                </div>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setGambar(null);
                    setPreview(null);
                  }}
                  className="absolute right-3 top-3 rounded-lg bg-red-600 p-2 text-white hover:bg-red-700"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* FOOTER */}
          <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={onClose}
            >
              Batal
            </Button>

            <Button
              type="submit"
              disabled={isPending}
              className="bg-gray-900 text-white hover:bg-gray-800"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {isEdit ? "Simpan Perubahan" : "Simpan Profil"}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
