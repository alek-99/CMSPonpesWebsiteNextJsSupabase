
"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  Plus,
  Search,
  Pencil,
  FileText,
  Eye,
  ImageIcon,
  CalendarDays,
  BookOpen,
} from "lucide-react";

import type { ProfilPonpes } from "@/app/actions/profile-ponpes";

import ProfilFormDialog from "./profil-form-dialog";
import ProfilDeleteButton from "./profil-delete-button";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  initialData: ProfilPonpes[];
}

const jenisLabel: Record<string, string> = {
  sejarah: "Sejarah Pondok",
  visi: "Visi",
  misi: "Misi",
  sambutan: "Sambutan Pimpinan",
  identitas: "Identitas Pondok",
};

export default function ProfilManager({
  initialData,
}: Props) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [selectedProfil, setSelectedProfil] =
    useState<ProfilPonpes | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRefreshing, startRefresh] = useTransition();

  const filteredData = useMemo(() => {
    return initialData.filter((item) => {
      const keyword = search.toLowerCase();

      return (
        item.judul.toLowerCase().includes(keyword) ||
        jenisLabel[item.jenis].toLowerCase().includes(keyword)
      );
    });
  }, [initialData, search]);

  const jumlahProfil = initialData.length;
  const jumlahGambar = initialData.filter(
    (item) => item.gambar_key
  ).length;

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function handleAdd() {
    setSelectedProfil(null);
    setIsDialogOpen(true);
  }

  function handleEdit(profil: ProfilPonpes) {
    setSelectedProfil(profil);
    setIsDialogOpen(true);
  }

  function handleSuccess() {
    refreshData();
  }

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-medium text-gray-900">
              Profil Pondok
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Profil Pondok
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Kelola informasi, sejarah, visi, misi, dan identitas
            Pondok Pesantren Mansyaul Huda.
          </p>
        </div>

        <Button
          onClick={handleAdd}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Profil
        </Button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Profil
              </p>

              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {jumlahProfil}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Dari 5 jenis profil
              </p>
            </div>

            <div className="rounded-lg bg-gray-100 p-3">
              <FileText className="h-6 w-6 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Profil Tersedia
              </p>

              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {jumlahProfil}/5
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Informasi yang sudah diisi
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-3">
              <BookOpen className="h-6 w-6 text-green-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Gambar Profil
              </p>

              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {jumlahGambar}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Gambar yang sudah diunggah
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-3">
              <ImageIcon className="h-6 w-6 text-blue-700" />
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        {/* TABLE HEADER */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">
              Daftar Profil Pondok
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Kelola seluruh informasi profil pondok pesantren.
            </p>
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <Input
              placeholder="Cari profil..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">

            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-600">
                  Profil
                </th>

                <th className="px-6 py-4 font-semibold text-gray-600">
                  Jenis
                </th>

                <th className="px-6 py-4 font-semibold text-gray-600">
                  Gambar
                </th>

                <th className="px-6 py-4 font-semibold text-gray-600">
                  Terakhir Diperbarui
                </th>

                <th className="px-6 py-4 text-right font-semibold text-gray-600">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {filteredData.length > 0 ? (
                filteredData.map((item) => {
                  const supabaseImage = item.gambar_key
                    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/mansyaul-huda-public/${item.gambar_key}`
                    : null;

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                            <FileText className="h-5 w-5 text-gray-600" />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {item.judul}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              ID: #{item.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700">
                          {jenisLabel[item.jenis]}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        {supabaseImage ? (
                          <div className="relative h-12 w-20 overflow-hidden rounded-md border border-gray-200">
                            <Image
                              src={supabaseImage}
                              alt={item.judul}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Tanpa gambar
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-gray-500">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-4 w-4" />

                          {new Date(item.diperbarui_pada).toLocaleDateString(
                            "id-ID",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(item)}
                            className="border-gray-200 text-gray-700 hover:bg-gray-100"
                          >
                            <Pencil className="mr-1.5 h-3.5 w-3.5" />
                            Edit
                          </Button>

                          <ProfilDeleteButton
                            id={item.id}
                            onSuccess={handleSuccess}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="mb-3 rounded-full bg-gray-100 p-4">
                        <Search className="h-6 w-6 text-gray-400" />
                      </div>

                      <p className="font-semibold text-gray-900">
                        Tidak ada profil ditemukan
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {search
                          ? "Coba gunakan kata kunci lainnya."
                          : "Belum ada data profil pondok yang ditambahkan."}
                      </p>

                      {!search && (
                        <Button
                          onClick={handleAdd}
                          className="mt-4 bg-gray-950 text-white hover:bg-gray-800"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Tambah Profil
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
          <p className="text-xs text-gray-500">
            Menampilkan {filteredData.length} dari {initialData.length} profil
          </p>

          {isRefreshing && (
            <span className="text-xs text-gray-500">
              Memperbarui data...
            </span>
          )}
        </div>
      </div>

      {/* FORM DIALOG */}
      <ProfilFormDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSuccess={handleSuccess}
        profil={selectedProfil}
      />
    </div>
  );
}
