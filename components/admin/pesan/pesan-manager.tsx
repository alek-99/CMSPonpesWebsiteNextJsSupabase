"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Eye,
  Mail,
  MailCheck,
  MailOpen,
  MessageSquare,
  Search,
  X,
} from "lucide-react";
import {
  deletePesan,
  updateStatusPesan,
  type KontakPesan,
  type PesanStatus,
} from "@/app/actions/kontak-pesan";
import { formatTanggal } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  initialData: KontakPesan[];
}

const statusStyle: Record<PesanStatus, string> = {
  baru: "border-blue-200 bg-blue-50 text-blue-700",
  dibaca: "border-amber-200 bg-amber-50 text-amber-700",
  dibalas: "border-emerald-200 bg-emerald-50 text-emerald-700",
  arsip: "border-gray-200 bg-gray-100 text-gray-600",
};

export default function PesanManager({ initialData }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [selected, setSelected] = useState<KontakPesan | null>(null);

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return initialData.filter((item) => {
      const matchStatus = statusFilter === "semua" || item.status === statusFilter;
      const matchQuery =
        item.nama.toLowerCase().includes(q) ||
        item.subjek.toLowerCase().includes(q) ||
        (item.email ?? "").toLowerCase().includes(q) ||
        (item.no_hp ?? "").toLowerCase().includes(q) ||
        item.pesan.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [initialData, search, statusFilter]);

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function handleChangeStatus(id: number, status: PesanStatus) {
    startTransition(async () => {
      const result = await updateStatusPesan(id, status);
      if (!result.success) {
        window.alert(result.message);
        return;
      }
      if (selected && selected.id === id) {
        setSelected({ ...selected, status });
      }
      refreshData();
    });
  }

  function openDetail(item: KontakPesan) {
    setSelected(item);
    if (item.status === "baru") {
      handleChangeStatus(item.id, "dibaca");
    }
  }

  const baruCount = initialData.filter((p) => p.status === "baru").length;
  const dibacaCount = initialData.filter((p) => p.status === "dibaca").length;
  const dibalasCount = initialData.filter((p) => p.status === "dibalas").length;

  return (
    <div className="space-y-7">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
          <span>Dashboard</span>
          <span>/</span>
          <span className="font-medium text-gray-900">Pesan Kontak</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-950">
          Pesan Kontak Masuk
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Baca, tandai status, dan kelola pesan dari pengunjung website.
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Pesan</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {initialData.length}
              </h3>
            </div>
            <div className="rounded-lg bg-gray-100 p-3">
              <MessageSquare className="h-6 w-6 text-gray-700" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Baru</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{baruCount}</h3>
            </div>
            <div className="rounded-lg bg-blue-50 p-3">
              <Mail className="h-6 w-6 text-blue-700" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Dibaca</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{dibacaCount}</h3>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <MailOpen className="h-6 w-6 text-amber-700" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Dibalas</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{dibalasCount}</h3>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <MailCheck className="h-6 w-6 text-emerald-700" />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">Daftar Pesan</h2>
            <p className="mt-1 text-sm text-gray-500">
              Menampilkan {filteredData.length} dari {initialData.length} pesan.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option value="semua">Semua Status</option>
              <option value="baru">Baru</option>
              <option value="dibaca">Dibaca</option>
              <option value="dibalas">Dibalas</option>
              <option value="arsip">Arsip</option>
            </select>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Cari pengirim atau subjek..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3.5">Pengirim</th>
                <th className="px-5 py-3.5">Subjek & Pesan</th>
                <th className="px-5 py-3.5">Waktu</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                    Belum ada pesan kontak masuk.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-950">{item.nama}</p>
                      <p className="text-xs text-gray-500">
                        {item.email || item.no_hp || "-"}
                      </p>
                    </td>
                    <td className="max-w-md px-5 py-4">
                      <p className="font-medium text-gray-900">{item.subjek}</p>
                      <p className="line-clamp-1 text-xs text-gray-500">{item.pesan}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500">
                      {formatTanggal(item.dibuat_pada, true)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          statusStyle[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openDetail(item)}
                        >
                          <Eye className="mr-1.5 h-3.5 w-3.5" />
                          Baca
                        </Button>
                        <DeleteConfirmButton
                          label=""
                          confirmMessage={`Hapus pesan dari "${item.nama}"?`}
                          onDelete={() => deletePesan(item.id)}
                          onSuccess={() => {
                            if (selected?.id === item.id) setSelected(null);
                            refreshData();
                          }}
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

      {/* DETAIL DIALOG */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-950">
                  {selected.subjek}
                </h3>
                <p className="text-xs text-gray-500">
                  Dari {selected.nama} • {formatTanggal(selected.dibuat_pada, true)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="grid gap-3 rounded-lg bg-gray-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-gray-500">Email:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {selected.email || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">No. HP / WhatsApp:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {selected.no_hp || "-"}
                  </span>
                </div>
              </div>

              <div className="whitespace-pre-wrap rounded-lg border border-gray-200 p-4 text-sm text-gray-800">
                {selected.pesan}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <div className="flex flex-wrap gap-2">
                  {(["baru", "dibaca", "dibalas", "arsip"] as PesanStatus[]).map(
                    (st) => (
                      <Button
                        key={st}
                        type="button"
                        size="sm"
                        variant={selected.status === st ? "default" : "outline"}
                        disabled={isPending}
                        onClick={() => handleChangeStatus(selected.id, st)}
                        className="capitalize"
                      >
                        {st === "arsip" && <Archive className="mr-1.5 h-3.5 w-3.5" />}
                        {st}
                      </Button>
                    )
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelected(null)}
                >
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
