"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  Save,
  Settings,
  X,
} from "lucide-react";
import {
  createPengaturan,
  deletePengaturan,
  savePengaturanUmum,
  updatePengaturan,
  type PengaturanItem,
} from "@/app/actions/pengaturan-website";
import { formatTanggal, getPublicStorageUrl } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  initialData: PengaturanItem[];
}

export default function PengaturanManager({ initialData }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"umum" | "kunci">("umum");

  const valueMap = useMemo(() => {
    const map = new Map<string, string>();
    initialData.forEach((item) => map.set(item.kunci, item.nilai ?? ""));
    return map;
  }, [initialData]);

  const [namaPondok, setNamaPondok] = useState(valueMap.get("nama_pondok") ?? "");
  const [deskripsiSingkat, setDeskripsiSingkat] = useState(
    valueMap.get("deskripsi_singkat") ?? ""
  );
  const [alamat, setAlamat] = useState(valueMap.get("alamat") ?? "");
  const [nomorWhatsapp, setNomorWhatsapp] = useState(
    valueMap.get("nomor_whatsapp") ?? ""
  );
  const [emailKontak, setEmailKontak] = useState(valueMap.get("email_kontak") ?? "");
  const [linkInstagram, setLinkInstagram] = useState(
    valueMap.get("link_instagram") ?? ""
  );
  const [linkFacebook, setLinkFacebook] = useState(
    valueMap.get("link_facebook") ?? ""
  );
  const [linkYoutube, setLinkYoutube] = useState(valueMap.get("link_youtube") ?? "");
  const [mapsEmbedUrl, setMapsEmbedUrl] = useState(
    valueMap.get("maps_embed_url") ?? ""
  );
  const [footerText, setFooterText] = useState(valueMap.get("footer_text") ?? "");
  const [seoTitle, setSeoTitle] = useState(valueMap.get("seo_title") ?? "");
  const [seoDescription, setSeoDescription] = useState(
    valueMap.get("seo_description") ?? ""
  );

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [umumMsg, setUmumMsg] = useState("");
  const [umumErr, setUmumErr] = useState("");

  // Custom key-value dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<PengaturanItem | null>(null);
  const [kunci, setKunci] = useState("");
  const [nilai, setNilai] = useState("");
  const [tipe, setTipe] = useState("text");
  const [kvError, setKvError] = useState("");

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function handleSaveUmum(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setUmumMsg("");
    setUmumErr("");

    const formData = new FormData();
    formData.set("nama_pondok", namaPondok);
    formData.set("deskripsi_singkat", deskripsiSingkat);
    formData.set("alamat", alamat);
    formData.set("nomor_whatsapp", nomorWhatsapp);
    formData.set("email_kontak", emailKontak);
    formData.set("link_instagram", linkInstagram);
    formData.set("link_facebook", linkFacebook);
    formData.set("link_youtube", linkYoutube);
    formData.set("maps_embed_url", mapsEmbedUrl);
    formData.set("footer_text", footerText);
    formData.set("seo_title", seoTitle);
    formData.set("seo_description", seoDescription);
    if (logoFile) formData.set("logo_file", logoFile);
    if (faviconFile) formData.set("favicon_file", faviconFile);

    startTransition(async () => {
      const result = await savePengaturanUmum(formData);
      if (!result.success) {
        setUmumErr(result.message);
        return;
      }
      setUmumMsg(result.message);
      setLogoFile(null);
      setFaviconFile(null);
      refreshData();
    });
  }

  function openCreateKv() {
    setSelected(null);
    setKunci("");
    setNilai("");
    setTipe("text");
    setKvError("");
    setIsDialogOpen(true);
  }

  function openEditKv(item: PengaturanItem) {
    setSelected(item);
    setKunci(item.kunci);
    setNilai(item.nilai ?? "");
    setTipe(item.tipe);
    setKvError("");
    setIsDialogOpen(true);
  }

  function handleSaveKv(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setKvError("");

    const formData = new FormData();
    formData.set("kunci", kunci);
    formData.set("nilai", nilai);
    formData.set("tipe", tipe);

    startTransition(async () => {
      const result = selected
        ? await updatePengaturan(selected.id, formData)
        : await createPengaturan(formData);

      if (!result.success) {
        setKvError(result.message);
        return;
      }

      setIsDialogOpen(false);
      refreshData();
    });
  }

  const currentLogoUrl = getPublicStorageUrl(valueMap.get("logo_key"));
  const currentFaviconUrl = getPublicStorageUrl(valueMap.get("favicon_key"));

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-medium text-gray-900">Pengaturan Website</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Pengaturan Website
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Konfigurasi identitas pondok, kontak, media sosial, logo, dan SEO global.
          </p>
        </div>

        {activeTab === "kunci" && (
          <Button
            onClick={openCreateKv}
            className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tambah Kunci
          </Button>
        )}
      </div>

      {/* TABS */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab("umum")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            activeTab === "umum"
              ? "border-gray-950 text-gray-950"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <Settings className="h-4 w-4" />
          Pengaturan Umum & SEO
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("kunci")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            activeTab === "kunci"
              ? "border-gray-950 text-gray-950"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <KeyRound className="h-4 w-4" />
          Semua Kunci ({initialData.length})
        </button>
      </div>

      {activeTab === "umum" ? (
        <form
          onSubmit={handleSaveUmum}
          className="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
        >
          {umumErr && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {umumErr}
            </div>
          )}
          {umumMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {umumMsg}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nama_pondok">Nama Pondok</Label>
              <Input
                id="nama_pondok"
                value={namaPondok}
                onChange={(e) => setNamaPondok(e.target.value)}
                placeholder="Ponpes Salafi Mansyaul Huda"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="footer_text">Teks Footer</Label>
              <Input
                id="footer_text"
                value={footerText}
                onChange={(e) => setFooterText(e.target.value)}
                placeholder="© 2026 Ponpes Salafi Mansyaul Huda"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deskripsi_singkat">Deskripsi Singkat</Label>
              <Textarea
                id="deskripsi_singkat"
                rows={3}
                value={deskripsiSingkat}
                onChange={(e) => setDeskripsiSingkat(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="alamat">Alamat Lengkap</Label>
              <Textarea
                id="alamat"
                rows={3}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="nomor_whatsapp">Nomor WhatsApp</Label>
              <Input
                id="nomor_whatsapp"
                value={nomorWhatsapp}
                onChange={(e) => setNomorWhatsapp(e.target.value)}
                placeholder="081234567890"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email_kontak">Email Kontak</Label>
              <Input
                id="email_kontak"
                type="email"
                value={emailKontak}
                onChange={(e) => setEmailKontak(e.target.value)}
                placeholder="info@mansyaulhuda.sch.id"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maps_embed_url">Google Maps Embed URL</Label>
              <Input
                id="maps_embed_url"
                value={mapsEmbedUrl}
                onChange={(e) => setMapsEmbedUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="link_instagram">Link Instagram</Label>
              <Input
                id="link_instagram"
                value={linkInstagram}
                onChange={(e) => setLinkInstagram(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="link_facebook">Link Facebook</Label>
              <Input
                id="link_facebook"
                value={linkFacebook}
                onChange={(e) => setLinkFacebook(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="link_youtube">Link YouTube</Label>
              <Input
                id="link_youtube"
                value={linkYoutube}
                onChange={(e) => setLinkYoutube(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="seo_title">SEO Title Global</Label>
              <Input
                id="seo_title"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo_description">SEO Description Global</Label>
              <Input
                id="seo_description"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="logo_file">Logo Website (JPG/PNG/WebP)</Label>
              <label
                htmlFor="logo_file"
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:bg-gray-50"
              >
                <ImagePlus className="h-4 w-4" />
                <span>{logoFile ? logoFile.name : "Unggah logo baru..."}</span>
              </label>
              <input
                id="logo_file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
              />
              {currentLogoUrl && (
                <img
                  src={currentLogoUrl}
                  alt="Logo saat ini"
                  className="mt-2 h-16 rounded border border-gray-200 object-contain p-1"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="favicon_file">Favicon Website (PNG/WebP)</Label>
              <label
                htmlFor="favicon_file"
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:bg-gray-50"
              >
                <ImagePlus className="h-4 w-4" />
                <span>{faviconFile ? faviconFile.name : "Unggah favicon baru..."}</span>
              </label>
              <input
                id="favicon_file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setFaviconFile(e.target.files?.[0] ?? null)}
              />
              {currentFaviconUrl && (
                <img
                  src={currentFaviconUrl}
                  alt="Favicon saat ini"
                  className="mt-2 h-12 w-12 rounded border border-gray-200 object-contain p-1"
                />
              )}
            </div>
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-4">
            <Button
              type="submit"
              disabled={isPending}
              className="bg-gray-950 px-6 text-white hover:bg-gray-800"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Simpan Pengaturan
            </Button>
          </div>
        </form>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Kunci</th>
                  <th className="px-5 py-3.5">Nilai</th>
                  <th className="px-5 py-3.5">Tipe</th>
                  <th className="px-5 py-3.5">Diperbarui</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {initialData.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                      Belum ada pengaturan tersimpan.
                    </td>
                  </tr>
                ) : (
                  initialData.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/60">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-gray-900">
                        {item.kunci}
                      </td>
                      <td className="max-w-sm truncate px-5 py-4 text-gray-600">
                        {item.nilai || "-"}
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-500">{item.tipe}</td>
                      <td className="px-5 py-4 text-xs text-gray-500">
                        {formatTanggal(item.diperbarui_pada, true)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditKv(item)}
                          >
                            <Pencil className="mr-1.5 h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <DeleteConfirmButton
                            label=""
                            confirmMessage={`Hapus pengaturan "${item.kunci}"?`}
                            onDelete={() => deletePengaturan(item.id)}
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
      )}

      {/* KV DIALOG */}
      {isDialogOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isPending) setIsDialogOpen(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-950">
                {selected ? "Edit Pengaturan" : "Tambah Pengaturan"}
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

            <form onSubmit={handleSaveKv} className="space-y-4 p-6">
              {kvError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {kvError}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="kunci">Kunci *</Label>
                <Input
                  id="kunci"
                  value={kunci}
                  onChange={(e) => setKunci(e.target.value)}
                  placeholder="nama_kunci"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipe">Tipe</Label>
                <select
                  id="tipe"
                  value={tipe}
                  onChange={(e) => setTipe(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                >
                  <option value="text">text</option>
                  <option value="textarea">textarea</option>
                  <option value="url">url</option>
                  <option value="email">email</option>
                  <option value="image">image</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nilai">Nilai</Label>
                <Textarea
                  id="nilai"
                  rows={3}
                  value={nilai}
                  onChange={(e) => setNilai(e.target.value)}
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
