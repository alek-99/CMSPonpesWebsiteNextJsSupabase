
"use client";

import { useEffect, useState, useTransition } from "react";
import {
  ImagePlus,
  Loader2,
  Save,
  Star,
  X,
  Search,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Globe,
} from "lucide-react";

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

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const WEBSITE_URL = "https://mansyaulhuda.sch.id";

const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const STOP_WORDS = [
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "untuk",
  "dengan",
  "pada",
  "dalam",
  "adalah",
  "atau",
  "ini",
  "itu",
  "sebagai",
  "oleh",
  "akan",
  "para",
  "sebuah",
  "agar",
  "lebih",
  "telah",
  "menjadi",
];

function potongTeks(teks: string, max: number) {
  if (teks.length <= max) return teks;

  const potongan = teks.substring(0, max);
  const batasKata = potongan.lastIndexOf(" ");

  return (
    (batasKata > max * 0.7
      ? potongan.substring(0, batasKata)
      : potongan
    ).trim()
  );
}

function buatKeyword(teks: string) {
  const words = teks
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 2 &&
        !STOP_WORDS.includes(word)
    );

  return [...new Set(words)].slice(0, 3).join(" ");
}

function buatMetaDescription(teks: string) {
  return potongTeks(teks.replace(/\s+/g, " ").trim(), 160);
}

function buatOgDescription(teks: string) {
  return potongTeks(teks.replace(/\s+/g, " ").trim(), 200);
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

  const [activeTab, setActiveTab] = useState<
    "konten" | "seo"
  >("konten");

  // ==========================================
  // FORM BERITA
  // ==========================================

  const [judul, setJudul] = useState("");
  const [slug, setSlug] = useState("");
  const [kategoriId, setKategoriId] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [konten, setKonten] = useState("");
  const [gambarAlt, setGambarAlt] = useState("");
  const [status, setStatus] =
    useState<BeritaStatus>("draft");

  const [unggulan, setUnggulan] = useState(false);
  const [selectedTagIds, setSelectedTagIds] =
    useState<number[]>([]);

  // ==========================================
  // FORM SEO
  // ==========================================

  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] =
    useState("");

  const [focusKeyword, setFocusKeyword] =
    useState("");

  const [canonicalUrl, setCanonicalUrl] =
    useState("");

  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] =
    useState("");

  // ==========================================
  // STATUS MANUAL SEO
  // ==========================================

  const [slugManual, setSlugManual] =
    useState(false);

  const [metaTitleManual, setMetaTitleManual] =
    useState(false);

  const [
    metaDescriptionManual,
    setMetaDescriptionManual,
  ] = useState(false);

  const [focusKeywordManual, setFocusKeywordManual] =
    useState(false);

  const [canonicalManual, setCanonicalManual] =
    useState(false);

  const [ogTitleManual, setOgTitleManual] =
    useState(false);

  const [
    ogDescriptionManual,
    setOgDescriptionManual,
  ] = useState(false);

  // ==========================================
  // GAMBAR
  // ==========================================

  const [gambarUtama, setGambarUtama] =
    useState<File | null>(null);

  const [previewUtama, setPreviewUtama] =
    useState<string | null>(null);

  const [ogImage, setOgImage] =
    useState<File | null>(null);

  const [previewOg, setPreviewOg] =
    useState<string | null>(null);

  // ==========================================
  // ERROR
  // ==========================================

  const [error, setError] = useState("");

  const isEdit = Boolean(berita);

  // ==========================================
  // RESET FORM
  // ==========================================

  useEffect(() => {
    if (!open) return;

    setActiveTab("konten");

    setJudul(berita?.judul ?? "");
    setSlug(berita?.slug ?? "");
    setKategoriId(
      berita?.kategori_id
        ? String(berita.kategori_id)
        : ""
    );

    setRingkasan(berita?.ringkasan ?? "");
    setKonten(berita?.konten ?? "");
    setGambarAlt(berita?.gambar_alt ?? "");

    setStatus(berita?.status ?? "draft");
    setUnggulan(berita?.unggulan ?? false);

    setSelectedTagIds(berita?.tag_ids ?? []);

    setMetaTitle(berita?.meta_title ?? "");
    setMetaDescription(
      berita?.meta_description ?? ""
    );

    setFocusKeyword(berita?.focus_keyword ?? "");
    setCanonicalUrl(berita?.canonical_url ?? "");

    setOgTitle(berita?.og_title ?? "");
    setOgDescription(berita?.og_description ?? "");

    // Reset status manual
    setSlugManual(false);
    setMetaTitleManual(false);
    setMetaDescriptionManual(false);
    setFocusKeywordManual(false);
    setCanonicalManual(false);
    setOgTitleManual(false);
    setOgDescriptionManual(false);

    // Reset file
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

  // ==========================================
  // OTOMATISASI SLUG
  // ==========================================

  useEffect(() => {
    if (!open || slugManual) return;

    setSlug(slugify(judul));
  }, [open, judul, slugManual]);

  // ==========================================
  // OTOMATISASI META TITLE
  // ==========================================

  useEffect(() => {
    if (!open || metaTitleManual) return;

    setMetaTitle(potongTeks(judul.trim(), 60));
  }, [open, judul, metaTitleManual]);

  // ==========================================
  // OTOMATISASI META DESCRIPTION
  // ==========================================

  useEffect(() => {
    if (!open || metaDescriptionManual) return;

    setMetaDescription(
      buatMetaDescription(ringkasan)
    );
  }, [open, ringkasan, metaDescriptionManual]);

  // ==========================================
  // OTOMATISASI FOCUS KEYWORD
  // ==========================================

  useEffect(() => {
    if (!open || focusKeywordManual) return;

    setFocusKeyword(buatKeyword(judul));
  }, [open, judul, focusKeywordManual]);

  // ==========================================
  // OTOMATISASI CANONICAL
  // ==========================================

  useEffect(() => {
    if (!open || canonicalManual) return;

    setCanonicalUrl(
      slug
        ? `${WEBSITE_URL}/berita/${slug}`
        : ""
    );
  }, [open, slug, canonicalManual]);

  // ==========================================
  // OTOMATISASI OG TITLE
  // ==========================================

  useEffect(() => {
    if (!open || ogTitleManual) return;

    setOgTitle(judul.trim());
  }, [open, judul, ogTitleManual]);

  // ==========================================
  // OTOMATISASI OG DESCRIPTION
  // ==========================================

  useEffect(() => {
    if (!open || ogDescriptionManual) return;

    setOgDescription(
      buatOgDescription(ringkasan)
    );
  }, [open, ringkasan, ogDescriptionManual]);

  // ==========================================
  // TOGGLE TAG
  // ==========================================

  function toggleTag(tagId: number) {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  }

  // ==========================================
  // RESET SEO OTOMATIS
  // ==========================================

  function resetSEO() {
    setSlugManual(false);
    setMetaTitleManual(false);
    setMetaDescriptionManual(false);
    setFocusKeywordManual(false);
    setCanonicalManual(false);
    setOgTitleManual(false);
    setOgDescriptionManual(false);

    setSlug(slugify(judul));
    setMetaTitle(potongTeks(judul.trim(), 60));
    setMetaDescription(
      buatMetaDescription(ringkasan)
    );
    setFocusKeyword(buatKeyword(judul));

    setCanonicalUrl(
      slugify(judul)
        ? `${WEBSITE_URL}/berita/${slugify(judul)}`
        : ""
    );

    setOgTitle(judul.trim());
    setOgDescription(
      buatOgDescription(ringkasan)
    );
  }

  // ==========================================
  // HANDLE FILE
  // ==========================================

  function handleFileChange(
    file: File | undefined,
    setFile: (f: File | null) => void,
    setPreview: (url: string | null) => void
  ) {
    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      setError(
        "Format gambar harus JPG, PNG, atau WebP."
      );
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setError("");

    setFile(file);

    setPreview(URL.createObjectURL(file));
  }

  // ==========================================
  // SEO STATUS
  // ==========================================

  const titleSEO =
    metaTitle.length >= 30 &&
    metaTitle.length <= 60;

  const descriptionSEO =
    metaDescription.length >= 120 &&
    metaDescription.length <= 160;

  const keywordSEO =
    focusKeyword.trim().length > 0;

  const keywordInTitle =
    keywordSEO &&
    judul.toLowerCase().includes(
      focusKeyword.toLowerCase()
    );

  const keywordInDescription =
    keywordSEO &&
    metaDescription.toLowerCase().includes(
      focusKeyword.toLowerCase()
    );

  const ringkasanSEO =
    ringkasan.trim().length >= 100;

  const seoChecks = [
    {
      label: "Meta title optimal",
      valid: titleSEO,
    },
    {
      label: "Meta description optimal",
      valid: descriptionSEO,
    },
    {
      label: "Focus keyword tersedia",
      valid: keywordSEO,
    },
    {
      label: "Keyword terdapat dalam judul",
      valid: keywordInTitle,
    },
    {
      label: "Keyword terdapat dalam deskripsi",
      valid: keywordInDescription,
    },
    {
      label: "Ringkasan berita cukup",
      valid: ringkasanSEO,
    },
  ];

  const seoScore = Math.round(
    (seoChecks.filter((item) => item.valid).length /
      seoChecks.length) *
      100
  );

  // ==========================================
  // SUBMIT FORM
  // ==========================================

  function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");

    if (
      !judul.trim() ||
      !ringkasan.trim() ||
      !konten.trim()
    ) {
      setError(
        "Judul, ringkasan, dan konten berita wajib diisi."
      );

      setActiveTab("konten");
      return;
    }

    if (!slug.trim()) {
      setError("Slug berita wajib diisi.");
      setActiveTab("konten");
      return;
    }

    const formData = new FormData();

    formData.set("judul", judul.trim());
    formData.set("slug", slug);
    formData.set("kategori_id", kategoriId);
    formData.set("ringkasan", ringkasan);
    formData.set("konten", konten);
    formData.set("gambar_alt", gambarAlt);
    formData.set("status", status);
    formData.set("unggulan", String(unggulan));

    formData.set(
      "tag_ids",
      selectedTagIds.join(",")
    );

    // SEO
    formData.set("meta_title", metaTitle);
    formData.set(
      "meta_description",
      metaDescription
    );
    formData.set("focus_keyword", focusKeyword);
    formData.set("canonical_url", canonicalUrl);
    formData.set("og_title", ogTitle);
    formData.set("og_description", ogDescription);

    // Files
    if (gambarUtama) {
      formData.set("gambar_utama", gambarUtama);
    }

    if (ogImage) {
      formData.set("og_image", ogImage);
    }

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

  if (!open) return null;

  // ==========================================
  // COMPONENT
  // ==========================================

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (
          e.target === e.currentTarget &&
          !isPending
        ) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-950">
              {isEdit
                ? "Edit Berita & Artikel"
                : "Tambah Berita & Artikel"}
            </h3>

            <p className="text-xs text-gray-500">
              Kelola konten, kategori, tag, dan optimasi SEO.
            </p>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* TABS */}
        <div className="flex gap-2 border-b border-gray-200 bg-gray-50 px-6 py-3">

          <button
            type="button"
            onClick={() => setActiveTab("konten")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === "konten"
                ? "bg-gray-950 text-white"
                : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            Konten & Tag
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("seo")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === "seo"
                ? "bg-gray-950 text-white"
                : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            SEO & Social Sharing
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto p-6">

            {/* ERROR */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {/* ================================= */}
            {/* TAB KONTEN */}
            {/* ================================= */}

            {activeTab === "konten" ? (
              <>
                {/* JUDUL & SLUG */}
                <div className="grid gap-4 md:grid-cols-2">

                  <div className="space-y-2">
                    <Label htmlFor="judul">
                      Judul Berita *
                    </Label>

                    <Input
                      id="judul"
                      value={judul}
                      onChange={(e) =>
                        setJudul(e.target.value)
                      }
                      placeholder="Masukkan judul berita..."
                      required
                    />
                  </div>

                  <div className="space-y-2">

                    <div className="flex items-center justify-between">
                      <Label htmlFor="slug">
                        Slug URL *
                      </Label>

                      <span className="text-[10px] font-semibold text-emerald-600">
                        {slugManual
                          ? "MANUAL"
                          : "OTOMATIS"}
                      </span>
                    </div>

                    <Input
                      id="slug"
                      value={slug}
                      onChange={(e) => {
                        setSlugManual(true);
                        setSlug(slugify(e.target.value));
                      }}
                      placeholder="slug-berita-anda"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setSlugManual(false);
                        setSlug(slugify(judul));
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Gunakan slug otomatis
                    </button>
                  </div>
                </div>

                {/* KATEGORI STATUS UNGGULAN */}
                <div className="grid gap-4 md:grid-cols-3">

                  <div className="space-y-2">
                    <Label htmlFor="kategori_id">
                      Kategori
                    </Label>

                    <select
                      id="kategori_id"
                      value={kategoriId}
                      onChange={(e) =>
                        setKategoriId(e.target.value)
                      }
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring/50"
                    >
                      <option value="">
                        -- Tanpa Kategori --
                      </option>

                      {categories.map((cat) => (
                        <option
                          key={cat.id}
                          value={cat.id}
                        >
                          {cat.nama_kategori}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">
                      Status Publikasi
                    </Label>

                    <select
                      id="status"
                      value={status}
                      onChange={(e) =>
                        setStatus(
                          e.target.value as BeritaStatus
                        )
                      }
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring/50"
                    >
                      <option value="draft">
                        Draft
                      </option>
                      <option value="terbit">
                        Terbit
                      </option>
                      <option value="arsip">
                        Arsip
                      </option>
                    </select>
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-gray-200 px-3.5 py-2 text-sm">
                      <input
                        type="checkbox"
                        checked={unggulan}
                        onChange={(e) =>
                          setUnggulan(e.target.checked)
                        }
                        className="h-4 w-4 rounded border-gray-300"
                      />

                      <Star className="h-4 w-4 text-amber-500" />

                      <span className="font-medium text-gray-800">
                        Berita Unggulan
                      </span>
                    </label>
                  </div>
                </div>

                {/* TAG */}
                <div className="space-y-2">
                  <Label>Tag Berita (Relasi)</Label>

                  {tags.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      Belum ada tag tersedia. Tambahkan tag di menu Tag Berita.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2 rounded-lg border border-gray-200 p-3">
                      {tags.map((tag) => {
                        const checked =
                          selectedTagIds.includes(tag.id);

                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() =>
                              toggleTag(tag.id)
                            }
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

                {/* RINGKASAN */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="ringkasan">
                      Ringkasan *
                    </Label>

                    <span className="text-xs text-gray-400">
                      {ringkasan.length} karakter
                    </span>
                  </div>

                  <Textarea
                    id="ringkasan"
                    rows={3}
                    value={ringkasan}
                    onChange={(e) =>
                      setRingkasan(e.target.value)
                    }
                    placeholder="Tuliskan ringkasan singkat berita..."
                    required
                  />
                </div>

                {/* KONTEN */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="konten">
                      Konten Lengkap *
                    </Label>

                    <span className="text-xs text-gray-400">
                      {konten.length} karakter
                    </span>
                  </div>

                  <Textarea
                    id="konten"
                    rows={10}
                    value={konten}
                    onChange={(e) =>
                      setKonten(e.target.value)
                    }
                    placeholder="Tulis isi berita lengkap..."
                    required
                  />
                </div>

                {/* GAMBAR UTAMA */}
                <div className="grid gap-4 md:grid-cols-2">

                  <div className="space-y-2">
                    <Label htmlFor="gambar_utama">
                      Gambar Utama
                    </Label>

                    <label
                      htmlFor="gambar_utama"
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-4 text-sm text-gray-600 transition hover:border-gray-400 hover:bg-gray-50"
                    >
                      <ImagePlus className="h-4 w-4" />

                      <span className="max-w-[230px] truncate">
                        {gambarUtama
                          ? gambarUtama.name
                          : "Pilih gambar utama..."}
                      </span>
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
                        className="mt-2 h-40 w-full rounded-lg border border-gray-200 object-cover"
                      />
                    )}

                    <p className="text-[11px] text-gray-400">
                      JPG, PNG, WebP. Maksimal 5 MB.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gambar_alt">
                      Alt Text Gambar
                    </Label>

                    <Input
                      id="gambar_alt"
                      value={gambarAlt}
                      onChange={(e) =>
                        setGambarAlt(e.target.value)
                      }
                      placeholder="Deskripsi gambar untuk SEO..."
                    />

                    <p className="text-xs text-gray-500">
                      Deskripsikan isi gambar secara singkat dan jelas.
                    </p>
                  </div>
                </div>
              </>
            ) : (

              /* ================================= */
              /* TAB SEO */
              /* ================================= */

              <div className="space-y-5">

                {/* HEADER SEO */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-gray-700" />

                      <h4 className="text-sm font-semibold text-gray-900">
                        SEO Optimization
                      </h4>
                    </div>

                    <p className="mt-1 text-xs text-gray-500">
                      Metadata dibuat otomatis dari judul dan ringkasan berita.
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={resetSEO}
                  >
                    <RotateCcw className="mr-2 h-3.5 w-3.5" />
                    Reset Otomatis
                  </Button>
                </div>

                {/* GOOGLE PREVIEW */}
                <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4">

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">
                        Google Search Preview
                      </h4>

                      <p className="text-xs text-gray-500">
                        Tampilan simulasi hasil pencarian.
                      </p>
                    </div>

                    <Globe className="h-5 w-5 text-gray-400" />
                  </div>

                  <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="mb-1 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100">
                        <Globe className="h-3.5 w-3.5 text-gray-500" />
                      </div>

                      <div>
                        <p className="text-xs text-gray-800">
                          Mansyaul Huda
                        </p>

                        <p className="text-[10px] text-gray-500">
                          {WEBSITE_URL.replace("https://", "")}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-green-800">
                      {WEBSITE_URL.replace("https://", "")}
                      /berita/{slug || "slug-berita"}
                    </p>

                    <h3 className="mt-1 text-lg leading-snug text-blue-800">
                      {metaTitle ||
                        judul ||
                        "Judul berita Anda"}
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-gray-600">
                      {metaDescription ||
                        ringkasan ||
                        "Deskripsi berita akan tampil di sini."}
                    </p>
                  </div>
                </div>

                {/* META TITLE */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="meta_title">
                      Meta Title
                    </Label>

                    <span className={`text-xs ${
                      titleSEO
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}>
                      {metaTitle.length}/60 karakter
                    </span>
                  </div>

                  <Input
                    id="meta_title"
                    value={metaTitle}
                    onChange={(e) => {
                      setMetaTitleManual(true);
                      setMetaTitle(e.target.value);
                    }}
                    placeholder="Judul SEO otomatis..."
                  />

                  <p className="text-xs text-gray-500">
                    Disarankan 30–60 karakter.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setMetaTitleManual(false);
                      setMetaTitle(
                        potongTeks(judul.trim(), 60)
                      );
                    }}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Gunakan judul otomatis
                  </button>
                </div>

                {/* META DESCRIPTION */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="meta_description">
                      Meta Description
                    </Label>

                    <span className={`text-xs ${
                      descriptionSEO
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}>
                      {metaDescription.length}/160 karakter
                    </span>
                  </div>

                  <Textarea
                    id="meta_description"
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => {
                      setMetaDescriptionManual(true);
                      setMetaDescription(e.target.value);
                    }}
                    placeholder="Deskripsi otomatis dari ringkasan berita..."
                  />

                  <p className="text-xs text-gray-500">
                    Disarankan 120–160 karakter.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setMetaDescriptionManual(false);
                      setMetaDescription(
                        buatMetaDescription(ringkasan)
                      );
                    }}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Gunakan ringkasan otomatis
                  </button>
                </div>

                {/* FOCUS KEYWORD */}
                <div className="space-y-2">
                  <Label htmlFor="focus_keyword">
                    Focus Keyword
                  </Label>

                  <Input
                    id="focus_keyword"
                    value={focusKeyword}
                    onChange={(e) => {
                      setFocusKeywordManual(true);
                      setFocusKeyword(e.target.value);
                    }}
                    placeholder="Kata kunci utama..."
                  />

                  <p className="text-xs text-gray-500">
                    Keyword utama yang menjadi fokus optimasi artikel.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setFocusKeywordManual(false);
                      setFocusKeyword(
                        buatKeyword(judul)
                      );
                    }}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Buat keyword otomatis
                  </button>
                </div>

                {/* CANONICAL */}
                <div className="space-y-2">
                  <Label htmlFor="canonical_url">
                    Canonical URL
                  </Label>

                  <Input
                    id="canonical_url"
                    value={canonicalUrl}
                    onChange={(e) => {
                      setCanonicalManual(true);
                      setCanonicalUrl(e.target.value);
                    }}
                    placeholder={`${WEBSITE_URL}/berita/slug`}
                  />

                  <p className="text-xs text-gray-500">
                    URL utama artikel untuk menghindari duplikasi konten.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setCanonicalManual(false);
                      setCanonicalUrl(
                        slug
                          ? `${WEBSITE_URL}/berita/${slug}`
                          : ""
                      );
                    }}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Gunakan canonical otomatis
                  </button>
                </div>

                {/* OPEN GRAPH */}
                <div className="space-y-4 rounded-xl border border-gray-200 p-4">

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">
                      Open Graph & Social Sharing
                    </h4>

                    <p className="mt-1 text-xs text-gray-500">
                      Metadata ketika berita dibagikan ke WhatsApp, Facebook, dan media sosial lainnya.
                    </p>
                  </div>

                  {/* OG TITLE */}
                  <div className="space-y-2">
                    <Label htmlFor="og_title">
                      Open Graph Title
                    </Label>

                    <Input
                      id="og_title"
                      value={ogTitle}
                      onChange={(e) => {
                        setOgTitleManual(true);
                        setOgTitle(e.target.value);
                      }}
                      placeholder="Judul untuk media sosial..."
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setOgTitleManual(false);
                        setOgTitle(judul.trim());
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Gunakan judul otomatis
                    </button>
                  </div>

                  {/* OG DESCRIPTION */}
                  <div className="space-y-2">
                    <Label htmlFor="og_description">
                      Open Graph Description
                    </Label>

                    <Textarea
                      id="og_description"
                      rows={3}
                      value={ogDescription}
                      onChange={(e) => {
                        setOgDescriptionManual(true);
                        setOgDescription(e.target.value);
                      }}
                      placeholder="Deskripsi untuk media sosial..."
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setOgDescriptionManual(false);
                        setOgDescription(
                          buatOgDescription(ringkasan)
                        );
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Gunakan ringkasan otomatis
                    </button>
                  </div>

                  {/* OG IMAGE */}
                  <div className="space-y-2">
                    <Label htmlFor="og_image">
                      Open Graph Image
                    </Label>

                    <label
                      htmlFor="og_image"
                      className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-4 text-sm text-gray-600 hover:border-gray-400 hover:bg-gray-50"
                    >
                      <ImagePlus className="h-4 w-4" />

                      <span className="max-w-[250px] truncate">
                        {ogImage
                          ? ogImage.name
                          : "Pilih gambar social sharing..."}
                      </span>
                    </label>

                    <input
                      id="og_image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(
                          e.target.files?.[0],
                          setOgImage,
                          setPreviewOg
                        )
                      }
                    />

                    {previewOg && (
                      <img
                        src={previewOg}
                        alt="Preview Open Graph"
                        className="mt-2 h-40 w-full rounded-lg border border-gray-200 object-cover"
                      />
                    )}

                    <p className="text-xs text-gray-500">
                      Disarankan gambar 1200 × 630 piksel.
                    </p>
                  </div>
                </div>

                {/* SEO SCORE */}
                <div className="space-y-4 rounded-xl border border-gray-200 p-4">

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">
                        SEO Content Analysis
                      </h4>

                      <p className="text-xs text-gray-500">
                        Evaluasi dasar metadata artikel.
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {seoScore}%
                      </p>

                      <p className="text-[10px] text-gray-500">
                        SEO Score
                      </p>
                    </div>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{
                        width: `${seoScore}%`,
                      }}
                    />
                  </div>

                  <div className="space-y-3">
                    {seoChecks.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="text-gray-700">
                          {item.label}
                        </span>

                        {item.valid ? (
                          <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                            <CheckCircle2 className="h-4 w-4" />
                            Baik
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-medium text-amber-600">
                            <AlertCircle className="h-4 w-4" />
                            Periksa
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] leading-relaxed text-gray-400">
                    Skor ini merupakan pemeriksaan dasar berdasarkan panjang metadata dan penggunaan keyword, bukan skor resmi Google.
                  </p>
                </div>
              </div>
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

              {isPending
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Berita"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
