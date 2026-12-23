"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  FileText,
  ImageIcon,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Star,
} from "lucide-react";
import { deleteBerita, type BeritaItem } from "@/app/actions/berita";
import type { BeritaKategori } from "@/app/actions/berita-kategori";
import type { BeritaTag } from "@/app/actions/berita-tag";
import { formatTanggal, getPublicStorageUrl } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import BeritaFormDialog from "./berita-form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  initialData: BeritaItem[];
  categories: BeritaKategori[];
  tags: BeritaTag[];
}

const statusBadge: Record<string, string> = {
  terbit: "bg-emerald-50 text-emerald-700 border-emerald-200",
  draft: "bg-amber-50 text-amber-700 border-amber-200",
  arsip: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function BeritaManager({ initialData, categories, tags }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("semua");
  const [selected, setSelected] = useState<BeritaItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [, startRefresh] = useTransition();

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    categories.forEach((c) => map.set(c.id, c.nama_kategori));
    return map;
  }, [categories]);

  const tagMap = useMemo(() => {
    const map = new Map<number, string>();
    tags.forEach((t) => map.set(t.id, t.nama_tag));
    return map;
  }, [tags]);

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return initialData.filter((item) => {
      const matchStatus = statusFilter === "semua" || item.status === statusFilter;
      const matchQuery =
        item.judul.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.ringkasan.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [initialData, search, statusFilter]);

  const totalTerbit = initialData.filter((b) => b.status === "terbit").length;
  const totalDraft = initialData.filter((b) => b.status === "draft").length;
  const totalViews = initialData.reduce((sum, b) => sum + (b.jumlah_dilihat || 0), 0);

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-medium text-gray-900">Berita & Artikel</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Berita & Artikel
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola berita, artikel, relasi kategori & tag, serta metadata SEO.
          </p>
        </div>

        <Button
          onClick={() => {
            setSelected(null);
            setIsDialogOpen(true);
          }}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Berita
        </Button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Berita</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {initialData.length}
              </h3>
            </div>
            <div className="rounded-lg bg-gray-100 p-3">
              <Newspaper className="h-6 w-6 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Terbit</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{totalTerbit}</h3>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Draft</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{totalDraft}</h3>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <FileText className="h-6 w-6 text-amber-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Dilihat</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{totalViews}</h3>
            </div>
            <div className="rounded-lg bg-blue-50 p-3">
              <Eye className="h-6 w-6 text-blue-700" />
            </div>
          </div>
        </div>
      </div>

      {/* LIST */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">Daftar Berita</h2>
            <p className="mt-1 text-sm text-gray-500">
              Menampilkan {filteredData.length} dari {initialData.length} berita.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option value="semua">Semua Status</option>
              <option value="terbit">Terbit</option>
              <option value="draft">Draft</option>
              <option value="arsip">Arsip</option>
            </select>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Cari judul atau slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredData.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-500">
              Belum ada berita yang sesuai filter.
            </div>
          ) : (
            filteredData.map((item) => {
              const imgUrl = getPublicStorageUrl(item.gambar_utama_key);
              const katName = item.kategori_id
                ? categoryMap.get(item.kategori_id)
                : null;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 hover:bg-gray-50/50 md:flex-row md:items-center"
                >
                  <div className="flex gap-4">
                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.gambar_alt || item.judul}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-400">
                          <ImageIcon className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            statusBadge[item.status] ?? statusBadge.draft
                          }`}
                        >
                          {item.status}
                        </span>
                        {katName && (
                          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-700">
                            {katName}
                          </span>
                        )}
                        {item.unggulan && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            Unggulan
                          </span>
                        )}
                      </div>

                      <h3 className="font-semibold text-gray-950">{item.judul}</h3>
                      <p className="line-clamp-1 text-xs text-gray-500">
                        {item.ringkasan}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-gray-400">
                        <span>Diperbarui: {formatTanggal(item.diperbarui_pada)}</span>
                        <span>•</span>
                        <span>{item.jumlah_dilihat}x dilihat</span>
                        {(item.tag_ids ?? []).length > 0 && (
                          <>
                            <span>•</span>
                            <div className="flex flex-wrap gap-1">
                              {(item.tag_ids ?? []).map((tid) => (
                                <span
                                  key={tid}
                                  className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600"
                                >
                                  #{tagMap.get(tid) ?? tid}
                                </span>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelected(item);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <DeleteConfirmButton
                      confirmMessage={`Hapus berita "${item.judul}"?`}
                      onDelete={() => deleteBerita(item.id)}
                      onSuccess={refreshData}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <BeritaFormDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSuccess={refreshData}
        berita={selected}
        categories={categories}
        tags={tags}
      />
    </div>
  );
}
