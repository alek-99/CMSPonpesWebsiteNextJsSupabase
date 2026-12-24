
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
  Building2,
  Globe,
  Mail,
  MapPin,
  Phone,
  
  Search,
  ExternalLink,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload,
  Link2,
  Hash,
  RefreshCw,
} from "lucide-react";
import {
  FaInstagram,
  FaFacebook,
  FaYoutube,
  FaFacebookF,
} from "react-icons/fa";
import {
  createPengaturan,
  deletePengaturan,
  savePengaturanUmum,
  updatePengaturan,
  type PengaturanItem,
} from "@/app/actions/pengaturan-website";

import {
  formatTanggal,
  getPublicStorageUrl,
} from "@/lib/admin/format";

import DeleteConfirmButton from "@/components/admin/delete-confirm-button";

interface Props {
  initialData: PengaturanItem[];
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

const labelClass =
  "mb-2 block text-[13px] font-semibold text-slate-700";

const sectionClass =
  "rounded-2xl border border-slate-200 bg-white shadow-sm";

function Field({
  label,
  id,
  children,
  description,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
  description?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {description && (
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <Icon size={19} />
      </div>
      <div>
        <h3 className="font-bold text-slate-900">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function Alert({
  type,
  message,
}: {
  type: "success" | "error";
  message: string;
}) {
  const success = type === "success";

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        success
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {success ? (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}

export default function PengaturanManager({
  initialData,
}: Props) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"umum" | "kunci">(
    "umum"
  );

  const valueMap = useMemo(() => {
    const map = new Map<string, string>();

    initialData.forEach((item) => {
      map.set(item.kunci, item.nilai ?? "");
    });

    return map;
  }, [initialData]);

  const [namaPondok, setNamaPondok] = useState(
    valueMap.get("nama_pondok") ?? ""
  );

  const [deskripsiSingkat, setDeskripsiSingkat] = useState(
    valueMap.get("deskripsi_singkat") ?? ""
  );

  const [alamat, setAlamat] = useState(
    valueMap.get("alamat") ?? ""
  );

  const [nomorWhatsapp, setNomorWhatsapp] = useState(
    valueMap.get("nomor_whatsapp") ?? ""
  );

  const [emailKontak, setEmailKontak] = useState(
    valueMap.get("email_kontak") ?? ""
  );

  const [linkInstagram, setLinkInstagram] = useState(
    valueMap.get("link_instagram") ?? ""
  );

  const [linkFacebook, setLinkFacebook] = useState(
    valueMap.get("link_facebook") ?? ""
  );

  const [linkYoutube, setLinkYoutube] = useState(
    valueMap.get("link_youtube") ?? ""
  );

  const [mapsEmbedUrl, setMapsEmbedUrl] = useState(
    valueMap.get("maps_embed_url") ?? ""
  );

  const [footerText, setFooterText] = useState(
    valueMap.get("footer_text") ?? ""
  );

  const [seoTitle, setSeoTitle] = useState(
    valueMap.get("seo_title") ?? ""
  );

  const [seoDescription, setSeoDescription] = useState(
    valueMap.get("seo_description") ?? ""
  );

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);

  const [umumMsg, setUmumMsg] = useState("");
  const [umumErr, setUmumErr] = useState("");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<PengaturanItem | null>(
    null
  );

  const [kunci, setKunci] = useState("");
  const [nilai, setNilai] = useState("");
  const [tipe, setTipe] = useState("text");
  const [kvError, setKvError] = useState("");

  const [search, setSearch] = useState("");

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

    if (logoFile) {
      formData.set("logo_file", logoFile);
    }

    if (faviconFile) {
      formData.set("favicon_file", faviconFile);
    }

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

  const currentLogoUrl = getPublicStorageUrl(
    valueMap.get("logo_key")
  );

  const currentFaviconUrl = getPublicStorageUrl(
    valueMap.get("favicon_key")
  );

  const filteredData = initialData.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.kunci.toLowerCase().includes(keyword) ||
      (item.nilai ?? "").toLowerCase().includes(keyword) ||
      item.tipe.toLowerCase().includes(keyword)
    );
  });

  const tabs = [
    {
      id: "umum" as const,
      label: "Pengaturan Umum",
      icon: Settings,
    },
    {
      id: "kunci" as const,
      label: "Konfigurasi Sistem",
      icon: KeyRound,
    },
  ];

  return (
    <div className="min-h-screen space-y-7 pb-10">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-slate-500">
              Website
            </span>
            <span>/</span>
            <span className="text-emerald-700">
              Pengaturan
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-lg shadow-emerald-700/15">
              <Settings size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Pengaturan Website
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Kelola identitas, informasi, tampilan, dan konfigurasi website pondok.
              </p>
            </div>
          </div>
        </div>

        {activeTab === "kunci" && (
          <button
            type="button"
            onClick={openCreateKv}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Plus size={17} />
            Tambah Pengaturan
          </button>
        )}
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`${sectionClass} flex items-center gap-4 p-5`}>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Globe size={21} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Identitas Website
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {namaPondok ? "Terkonfigurasi" : "Belum diatur"}
            </p>
          </div>
        </div>

        <div className={`${sectionClass} flex items-center gap-4 p-5`}>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <KeyRound size={21} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Total Konfigurasi
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {initialData.length}
              <span className="ml-1 text-xs font-normal text-slate-400">
                kunci
              </span>
            </p>
          </div>
        </div>

        <div className={`${sectionClass} flex items-center gap-4 p-5`}>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ImagePlus size={21} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Branding Website
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {currentLogoUrl ? "Logo tersedia" : "Belum tersedia"}
            </p>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="flex flex-col gap-4 border-b border-slate-200 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 items-center gap-2 px-5 py-3 text-sm font-semibold transition ${
                  active
                    ? "text-emerald-700"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon size={17} />
                {tab.label}

                {tab.id === "kunci" && (
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                    {initialData.length}
                  </span>
                )}

                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-emerald-700" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* GENERAL SETTINGS */}
      {activeTab === "umum" ? (
        <form
          onSubmit={handleSaveUmum}
          className="space-y-6"
        >
          {umumErr && (
            <Alert type="error" message={umumErr} />
          )}

          {umumMsg && (
            <Alert type="success" message={umumMsg} />
          )}

          {/* IDENTITAS */}
          <section className={`${sectionClass} p-5 sm:p-7`}>
            <SectionHeader
              icon={Building2}
              title="Identitas Pondok"
              description="Informasi utama yang digunakan untuk memperkenalkan pondok pesantren."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                id="nama_pondok"
                label="Nama Pondok Pesantren"
                description="Nama resmi yang akan ditampilkan pada website."
              >
                <input
                  id="nama_pondok"
                  value={namaPondok}
                  onChange={(e) => setNamaPondok(e.target.value)}
                  placeholder="Ponpes Mansyaul Huda"
                  className={inputClass}
                />
              </Field>

              <Field
                id="footer_text"
                label="Teks Footer"
                description="Teks hak cipta pada bagian bawah website."
              >
                <input
                  id="footer_text"
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  placeholder="© 2026 Ponpes Mansyaul Huda"
                  className={inputClass}
                />
              </Field>

              <div className="md:col-span-2">
                <Field
                  id="deskripsi_singkat"
                  label="Deskripsi Singkat"
                  description="Deskripsi singkat mengenai pondok pesantren."
                >
                  <textarea
                    id="deskripsi_singkat"
                    rows={4}
                    value={deskripsiSingkat}
                    onChange={(e) =>
                      setDeskripsiSingkat(e.target.value)
                    }
                    placeholder="Tuliskan deskripsi singkat pondok pesantren..."
                    className={`${inputClass} resize-y`}
                  />
                </Field>
              </div>
            </div>
          </section>

          {/* CONTACT */}
          <section className={`${sectionClass} p-5 sm:p-7`}>
            <SectionHeader
              icon={Phone}
              title="Informasi Kontak"
              description="Alamat dan informasi yang dapat digunakan pengunjung untuk menghubungi pondok."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field
                  id="alamat"
                  label="Alamat Lengkap"
                >
                  <textarea
                    id="alamat"
                    rows={3}
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Masukkan alamat lengkap pondok..."
                    className={`${inputClass} resize-y`}
                  />
                </Field>
              </div>

              <Field
                id="nomor_whatsapp"
                label="Nomor WhatsApp"
              >
                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="nomor_whatsapp"
                    value={nomorWhatsapp}
                    onChange={(e) =>
                      setNomorWhatsapp(e.target.value)
                    }
                    placeholder="081234567890"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </Field>

              <Field
                id="email_kontak"
                label="Email Kontak"
              >
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="email_kontak"
                    type="email"
                    value={emailKontak}
                    onChange={(e) =>
                      setEmailKontak(e.target.value)
                    }
                    placeholder="info@mansyaulhuda.sch.id"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </Field>

              <div className="md:col-span-2">
                <Field
                  id="maps_embed_url"
                  label="Google Maps Embed URL"
                  description="Masukkan URL embed Google Maps, bukan URL halaman pencarian biasa."
                >
                  <div className="relative">
                    <MapPin
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="maps_embed_url"
                      value={mapsEmbedUrl}
                      onChange={(e) =>
                        setMapsEmbedUrl(e.target.value)
                      }
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </Field>
              </div>
            </div>
          </section>

          {/* SOCIAL MEDIA */}
          <section className={`${sectionClass} p-5 sm:p-7`}>
            <SectionHeader
              icon={Link2}
              title="Media Sosial"
              description="Hubungkan website dengan akun media sosial resmi pondok pesantren."
            />

            <div className="grid gap-5 md:grid-cols-3">
              <Field
                id="link_instagram"
                label="Instagram"
              >
                <div className="relative">
                  <FaInstagram
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-500"
                  />
                  <input
                    id="link_instagram"
                    value={linkInstagram}
                    onChange={(e) =>
                      setLinkInstagram(e.target.value)
                    }
                    placeholder="https://instagram.com/..."
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </Field>

              <Field
                id="link_facebook"
                label="Facebook"
              >
                <div className="relative">
                  <FaFacebookF
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600"
                  />
                  <input
                    id="link_facebook"
                    value={linkFacebook}
                    onChange={(e) =>
                      setLinkFacebook(e.target.value)
                    }
                    placeholder="https://facebook.com/..."
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </Field>

              <Field
                id="link_youtube"
                label="YouTube"
              >
                <div className="relative">
                  <FaYoutube
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-red-600"
                  />
                  <input
                    id="link_youtube"
                    value={linkYoutube}
                    onChange={(e) =>
                      setLinkYoutube(e.target.value)
                    }
                    placeholder="https://youtube.com/..."
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </Field>
            </div>
          </section>

          {/* SEO */}
          <section className={`${sectionClass} p-5 sm:p-7`}>
            <SectionHeader
              icon={Search}
              title="Optimasi SEO"
              description="Konfigurasi metadata global untuk membantu website ditemukan melalui mesin pencari."
            />

            <div className="space-y-5">
              <Field
                id="seo_title"
                label="SEO Title Global"
                description="Judul utama website yang digunakan sebagai default metadata."
              >
                <input
                  id="seo_title"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="Ponpes Mansyaul Huda"
                  className={inputClass}
                />
              </Field>

              <Field
                id="seo_description"
                label="SEO Description Global"
                description="Deskripsi singkat website untuk mesin pencari."
              >
                <textarea
                  id="seo_description"
                  rows={3}
                  value={seoDescription}
                  onChange={(e) =>
                    setSeoDescription(e.target.value)
                  }
                  placeholder="Deskripsi website pondok pesantren..."
                  className={`${inputClass} resize-y`}
                />
              </Field>
            </div>
          </section>

          {/* BRANDING */}
          <section className={`${sectionClass} p-5 sm:p-7`}>
            <SectionHeader
              icon={ImagePlus}
              title="Branding Website"
              description="Atur logo utama dan favicon yang digunakan pada website."
            />

            <div className="grid gap-6 md:grid-cols-2">
              {/* LOGO */}
              <div>
                <label className={labelClass}>
                  Logo Website
                </label>

                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-emerald-400">
                  <div className="flex min-h-36 flex-col items-center justify-center gap-3">
                    {logoFile ? (
                      <p className="max-w-full truncate text-sm font-medium text-emerald-700">
                        {logoFile.name}
                      </p>
                    ) : currentLogoUrl ? (
                      <img
                        src={currentLogoUrl}
                        alt="Logo website"
                        className="h-20 max-w-full object-contain"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                        <ImagePlus size={28} />
                      </div>
                    )}

                    <label
                      htmlFor="logo_file"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
                    >
                      <Upload size={14} />
                      Pilih Logo
                    </label>

                    <input
                      id="logo_file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        setLogoFile(e.target.files?.[0] ?? null)
                      }
                    />

                    <p className="text-[11px] text-slate-400">
                      JPG, PNG atau WebP
                    </p>
                  </div>
                </div>
              </div>

              {/* FAVICON */}
              <div>
                <label className={labelClass}>
                  Favicon Website
                </label>

                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-emerald-400">
                  <div className="flex min-h-36 flex-col items-center justify-center gap-3">
                    {faviconFile ? (
                      <p className="max-w-full truncate text-sm font-medium text-emerald-700">
                        {faviconFile.name}
                      </p>
                    ) : currentFaviconUrl ? (
                      <img
                        src={currentFaviconUrl}
                        alt="Favicon website"
                        className="h-16 w-16 rounded-xl bg-white object-contain p-2 shadow-sm"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                        <Globe size={28} />
                      </div>
                    )}

                    <label
                      htmlFor="favicon_file"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
                    >
                      <Upload size={14} />
                      Pilih Favicon
                    </label>

                    <input
                      id="favicon_file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        setFaviconFile(e.target.files?.[0] ?? null)
                      }
                    />

                    <p className="text-[11px] text-slate-400">
                      PNG atau WebP
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SAVE */}
          <div className="sticky bottom-4 z-20 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur-md sm:flex-row">
            <p className="text-xs text-slate-500">
              Pastikan semua informasi sudah benar sebelum menyimpan.
            </p>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isPending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {isPending ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>
        </form>
      ) : (
        /* KEY VALUE SETTINGS */
        <div className={`${sectionClass} overflow-hidden`}>
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h3 className="font-bold text-slate-900">
                Konfigurasi Sistem
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Kelola seluruh pengaturan tambahan dalam format key-value.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pengaturan..."
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Kunci Pengaturan</th>
                  <th className="px-6 py-4">Nilai</th>
                  <th className="px-6 py-4">Tipe</th>
                  <th className="px-6 py-4">Diperbarui</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-16 text-center"
                    >
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <FileText size={23} />
                      </div>
                      <p className="mt-3 font-semibold text-slate-700">
                        Tidak ada pengaturan ditemukan
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Coba gunakan kata kunci pencarian lain.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                            <Hash size={16} />
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-800">
                            {item.kunci}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-6 py-4">
                        <p className="truncate text-xs text-slate-600">
                          {item.nilai || "-"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase text-blue-700">
                          {item.tipe}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatTanggal(item.diperbarui_pada, true)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditKv(item)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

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

          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
            <span>
              Menampilkan {filteredData.length} dari {initialData.length} pengaturan
            </span>
            <span>
              Konfigurasi Website
            </span>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT */}
      {isDialogOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !isPending
            ) {
              setIsDialogOpen(false);
            }
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  {selected ? (
                    <Pencil size={19} />
                  ) : (
                    <Plus size={19} />
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {selected
                      ? "Edit Pengaturan"
                      : "Tambah Pengaturan"}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Konfigurasi key-value website.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={() => setIsDialogOpen(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSaveKv}
              className="space-y-5 p-6"
            >
              {kvError && (
                <Alert type="error" message={kvError} />
              )}

              <Field
                id="kunci"
                label="Kunci Pengaturan"
                description="Gunakan format snake_case, misalnya nama_kunci."
              >
                <input
                  id="kunci"
                  value={kunci}
                  onChange={(e) => setKunci(e.target.value)}
                  placeholder="nama_kunci"
                  required
                  disabled={isPending}
                  className={inputClass}
                />
              </Field>

              <Field
                id="tipe"
                label="Tipe Data"
              >
                <select
                  id="tipe"
                  value={tipe}
                  onChange={(e) => setTipe(e.target.value)}
                  disabled={isPending}
                  className={inputClass}
                >
                  <option value="text">Text</option>
                  <option value="textarea">Textarea</option>
                  <option value="url">URL</option>
                  <option value="email">Email</option>
                  <option value="image">Image</option>
                </select>
              </Field>

              <Field
                id="nilai"
                label="Nilai Pengaturan"
              >
                <textarea
                  id="nilai"
                  rows={4}
                  value={nilai}
                  onChange={(e) => setNilai(e.target.value)}
                  placeholder="Masukkan nilai pengaturan..."
                  disabled={isPending}
                  className={`${inputClass} resize-y`}
                />
              </Field>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setIsDialogOpen(false)}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                >
                  {isPending ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}
                  {isPending ? "Menyimpan..." : "Simpan Pengaturan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
