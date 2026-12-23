"use client";

import { useEffect, useState, useTransition } from "react";
import { ImagePlus, Loader2, Save, Star, X } from "lucide-react";
import {
  createBerita,
  updateBerita,
  type BeritaItem,
  type BeritaStatus,
} from "@/app/actions/berita";
import type { BeritaKategori } from "@/app/actions/berita-kategori";
import type { BeritaTag } from "@/app/actions/berita-tag";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/admin/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  berita: BeritaItem | null;
  categories: BeritaKategori[];
  tags: BeritaTag[];
}

export default function BeritaFormDialog({
  open,
  onClose,
  onSuccess,
  berita,
  categories,
  tags,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"konten" | "seo">("konten");

  const [judul, setJudul] = useState("");
  const [slug, setSlug] = useState("");
  const [kategoriId, setKategoriId] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [konten, setKonten] = useState("");
  const [gambarAlt, setGambarAlt] = useState("");
  const [status, setStatus] = useState<BeritaStatus>("draft");
  const [unggulan, setUnggulan] = useState(false);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);

  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");

  const [gambarUtama, setGambarUtama] = useState<File | null>(null);
  const [previewUtama, setPreviewUtama] = useState<string | null>(null);
  const [ogImage, setOgImage] = useState<File | null>(null);
  const [previewOg, setPreviewOg] = useState<string | null>(null);
  const [error, setError] = useState("");

  const isEdit = Boolean(berita);

  useEffect(() => {
    if (!open) return;

    setActiveTab("konten");
    setJudul(berita?.judul ?? "");
    setSlug(berita?.slug ?? "");
    setKategoriId(berita?.kategori_id ? String(berita.kategori_id) : "");
    setRingkasan(berita?.ringkasan ?? "");
    setKonten(berita?.konten ?? "");
    setGambarAlt(berita?.gambar_alt ?? "");
    setStatus(berita?.status ?? "draft");
    setUnggulan(berita?.unggulan ?? false);
    setSelectedTagIds(berita?.tag_ids ?? []);

    setMetaTitle(berita?.meta_title ?? "");
    setMetaDescription(berita?.meta_description ?? "");
    setFocusKeyword(berita?.focus_keyword ?? "");
    setCanonicalUrl(berita?.canonical_url ?? "");
    setOgTitle(berita?.og_title ?? "");
    setOgDescription(berita?.og_description ?? "");

    setGambarUtama(null);
    setOgImage(null);
    setError("");

    const supabase = createClient();
    if (berita?.gambar_utama_key) {
      const { data } = supabase.storage
        .from("mansyaul-huda-public")
        .getPublicUrl(berita.gambar_utama_key);
      setPreviewUtama(data.publicUrl);
    } else {
      setPreviewUtama(null);
    }

    if (berita?.og_image_key) {
      const { data } = supabase.storage
        .from("mansyaul-huda-public")
        .getPublicUrl(berita.og_image_key);
      setPreviewOg(data.publicUrl);
    } else {
      setPreviewOg(null);
    }
  }, [open, berita]);

  if (!open) return null;

  function toggleTag(tagId: number) {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  }

  function handleFileChange(
    file: File | undefined,
    setFile: (f: File | null) => void,
    setPreview: (url: string | null) => void
  ) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Format gambar harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }
    setError("");
    setFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!judul.trim() || !ringkasan.trim() || !konten.trim()) {
      setError("Judul, ringkasan, dan konten berita wajib diisi.");
      setActiveTab("konten");
      return;
    }

    const formData = new FormData();
    formData.set("judul", judul);
    formData.set("slug", slug || slugify(judul));
    formData.set("kategori_id", kategoriId);
    formData.set("ringkasan", ringkasan);
    formData.set("konten", konten);
    formData.set("gambar_alt", gambarAlt);
    formData.set("status", status);
    formData.set("unggulan", String(unggulan));
    formData.set("tag_ids", selectedTagIds.join(","));

    formData.set("meta_title", metaTitle);
    formData.set("meta_description", metaDescription);
    formData.set("focus_keyword", focusKeyword);
    formData.set("canonical_url", canonicalUrl);
    formData.set("og_title", ogTitle);
    formData.set("og_description", ogDescription);

    if (gambarUtama) formData.set("gambar_utama", gambarUtama);
    if (ogImage) formData.set("og_image", ogImage);

    startTransition(async () => {
      const result =
        isEdit && berita
          ? await updateBerita(berita.id, formData)
          : await createBerita(formData);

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
        if (e.target === e.currentTarget && !isPending) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-950">
              {isEdit ? "Edit Berita & Artikel" : "Tambah Berita & Artikel"}
            </h3>
            <p className="text-xs text-gray-500">
              Lengkapi konten berita, relasi tag, dan optimasi SEO.
            </p>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* TABS */}
        <div className="flex gap-2 border-b border-gray-200 bg-gray-50 px-6 py-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("konten")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "konten"
                ? "bg-gray-950 text-white"
                : "text-gray-600 hover:bg-gray-200/70"
            }`}
          >
            Konten & Tag
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("seo")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "seo"
                ? "bg-gray-950 text-white"
                : "text-gray-600 hover:bg-gray-200/70"
            }`}
          >
            SEO & Social Sharing
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {activeTab === "konten" ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="judul">Judul Berita *</Label>
                    <Input
                      id="judul"
                      value={judul}
                      onChange={(e) => {
                        const val = e.target.value;
                        setJudul(val);
                        if (!isEdit) setSlug(slugify(val));
                      }}
                      placeholder="Masukkan judul berita..."
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug URL *</Label>
                    <Input
                      id="slug"
                      value={slug}
                      onChange={(e) => setSlug(slugify(e.target.value))}
                      placeholder="slug-berita-anda"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="kategori_id">Kategori</Label>
                    <select
                      id="kategori_id"
                      value={kategoriId}
                      onChange={(e) => setKategoriId(e.target.value)}
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring/50"
                    >
                      <option value="">-- Tanpa Kategori --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.nama_kategori}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status Publikasi</Label>
                    <select
                      id="status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as BeritaStatus)}
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring/50"
                    >
                      <option value="draft">Draft</option>
                      <option value="terbit">Terbit</option>
                      <option value="arsip">Arsip</option>
                    </select>
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-gray-200 px-3.5 py-2 text-sm">
                      <input
                        type="checkbox"
                        checked={unggulan}
                        onChange={(e) => setUnggulan(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <Star className="h-4 w-4 text-amber-500" />
                      <span className="font-medium text-gray-800">Berita Unggulan</span>
                    </label>
                  </div>
                </div>

                {/* TAG RELASI */}
                <div className="space-y-2">
                  <Label>Tag Berita (Relasi)</Label>
                  {tags.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      Belum ada tag tersedia. Tambahkan tag di menu Tag Berita.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2 rounded-lg border border-gray-200 p-3">
                      {tags.map((tag) => {
                        const checked = selectedTagIds.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => toggleTag(tag.id)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                              checked
                                ? "border-gray-950 bg-gray-950 text-white"
                                : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            #{tag.nama_tag}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ringkasan">Ringkasan *</Label>
                  <Textarea
                    id="ringkasan"
                    rows={2}
                    value={ringkasan}
                    onChange={(e) => setRingkasan(e.target.value)}
                    placeholder="Ringkasan singkat berita..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="konten">Konten Lengkap *</Label>
                  <Textarea
                    id="konten"
                    rows={8}
                    value={konten}
                    onChange={(e) => setKonten(e.target.value)}
                    placeholder="Tulis isi berita lengkap..."
                    required
                  />
                </div>

                {/* GAMBAR UTAMA */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="gambar_utama">Gambar Utama (JPG/PNG/WebP, maks 5 MB)</Label>
                    <label
                      htmlFor="gambar_utama"
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:border-gray-400 hover:bg-gray-50"
                    >
                      <ImagePlus className="h-4 w-4" />
                      <span>{gambarUtama ? gambarUtama.name : "Pilih gambar utama..."}</span>
                    </label>
                    <input
                      id="gambar_utama"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(
                          e.target.files?.[0],
                          setGambarUtama,
                          setPreviewUtama
                        )
                      }
                    />
                    {previewUtama && (
                      <img
                        src={previewUtama}
                        alt="Preview gambar utama"
                        className="mt-2 h-36 w-full rounded-lg border border-gray-200 object-cover"
                      />
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gambar_alt">Alt Text Gambar</Label>
                    <Input
                      id="gambar_alt"
                      value={gambarAlt}
                      onChange={(e) => setGambarAlt(e.target.value)}
                      placeholder="Deskripsi gambar untuk aksesibilitas & SEO"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="meta_title">Meta Title</Label>
                    <Input
                      id="meta_title"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      placeholder="Judul di hasil pencarian Google"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="focus_keyword">Focus Keyword</Label>
                    <Input
                      id="focus_keyword"
                      value={focusKeyword}
                      onChange={(e) => setFocusKeyword(e.target.value)}
                      placeholder="Kata kunci utama"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="meta_description">Meta Description</Label>
                  <Textarea
                    id="meta_description"
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder="Deskripsi singkat untuk mesin pencari (150-160 karakter)"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="canonical_url">Canonical URL</Label>
                  <Input
                    id="canonical_url"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder="https://mansyaulhuda.sch.id/berita/..."
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="og_title">Open Graph Title</Label>
                    <Input
                      id="og_title"
                      value={ogTitle}
                      onChange={(e) => setOgTitle(e.target.value)}
                      placeholder="Judul saat dibagikan ke media sosial"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="og_image">Open Graph Image</Label>
                    <Input
                      id="og_image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) =>
                        handleFileChange(e.target.files?.[0], setOgImage, setPreviewOg)
                      }
                    />
                    {previewOg && (
                      <img
                        src={previewOg}
                        alt="Preview OG"
                        className="mt-2 h-28 w-full rounded-lg border border-gray-200 object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="og_description">Open Graph Description</Label>
                  <Textarea
                    id="og_description"
                    rows={2}
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    placeholder="Deskripsi saat dibagikan ke media sosial"
                  />
                </div>
              </>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-2 border-t border-gray-200 bg-gray-50 px-6 py-4">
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
              className="bg-gray-950 text-white hover:bg-gray-800"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isEdit ? "Simpan Perubahan" : "Simpan Berita"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
