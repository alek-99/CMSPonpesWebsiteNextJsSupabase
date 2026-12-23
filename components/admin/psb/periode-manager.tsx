"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  createPeriode,
  deletePeriode,
  updatePeriode,
  type PeriodeStatus,
  type PsbPeriode,
} from "@/app/actions/psb-periode";
import { formatTanggal } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  initialData: PsbPeriode[];
}

const statusStyle: Record<PeriodeStatus, string> = {
  dibuka: "border-emerald-200 bg-emerald-50 text-emerald-700",
  draft: "border-amber-200 bg-amber-50 text-amber-700",
  ditutup: "border-gray-200 bg-gray-100 text-gray-600",
};

export default function PeriodeManager({ initialData }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<PsbPeriode | null>(null);

  const [namaPeriode, setNamaPeriode] = useState("");
  const [tahunAjaran, setTahunAjaran] = useState("");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [persyaratan, setPersyaratan] = useState("");
  const [status, setStatus] = useState<PeriodeStatus>("draft");
  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return initialData.filter(
      (item) =>
        item.nama_periode.toLowerCase().includes(q) ||
        item.tahun_ajaran.toLowerCase().includes(q)
    );
  }, [initialData, search]);

  const periodeDibuka = initialData.find((p) => p.status === "dibuka");

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function openCreate() {
    setSelected(null);
    setNamaPeriode("");
    setTahunAjaran("");
    setTanggalMulai("");
    setTanggalSelesai("");
    setDeskripsi("");
    setPersyaratan("");
    setStatus("draft");
    setError("");
    setIsDialogOpen(true);
  }

  function openEdit(item: PsbPeriode) {
    setSelected(item);
    setNamaPeriode(item.nama_periode);
    setTahunAjaran(item.tahun_ajaran);
    setTanggalMulai(item.tanggal_mulai);
    setTanggalSelesai(item.tanggal_selesai);
    setDeskripsi(item.deskripsi ?? "");
    setPersyaratan(item.persyaratan ?? "");
    setStatus(item.status);
    setError("");
    setIsDialogOpen(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const formData = new FormData();
    formData.set("nama_periode", namaPeriode);
    formData.set("tahun_ajaran", tahunAjaran);
    formData.set("tanggal_mulai", tanggalMulai);
    formData.set("tanggal_selesai", tanggalSelesai);
    formData.set("deskripsi", deskripsi);
    formData.set("persyaratan", persyaratan);
    formData.set("status", status);

    startTransition(async () => {
      const result = selected
        ? await updatePeriode(selected.id, formData)
        : await createPeriode(formData);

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
            <span>PSB</span>
            <span>/</span>
            <span className="font-medium text-gray-900">Periode PSB</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Periode PSB
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola jadwal gelombang pendaftaran santri baru. Hanya satu periode yang dapat berstatus dibuka.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Periode
        </Button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Periode</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {initialData.length}
              </h3>
            </div>
            <div className="rounded-lg bg-gray-100 p-3">
              <ClipboardList className="h-6 w-6 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Periode Aktif Saat Ini</p>
              <h3 className="mt-2 text-lg font-bold text-gray-950">
                {periodeDibuka ? periodeDibuka.nama_periode : "Belum ada periode dibuka"}
              </h3>
              {periodeDibuka && (
                <p className="mt-1 text-xs text-gray-500">
                  {periodeDibuka.tahun_ajaran} • {periodeDibuka.pendaftar_count ?? 0} pendaftar
                </p>
              )}
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-700" />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">Daftar Periode PSB</h2>
            <p className="mt-1 text-sm text-gray-500">
              Menampilkan {filteredData.length} dari {initialData.length} periode.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Cari periode atau tahun ajaran..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3.5">Periode</th>
                <th className="px-5 py-3.5">Tahun Ajaran</th>
                <th className="px-5 py-3.5">Jadwal</th>
                <th className="px-5 py-3.5">Pendaftar</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
                    Belum ada data periode PSB.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-4 font-medium text-gray-950">
                      {item.nama_periode}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{item.tahun_ajaran}</td>
                    <td className="px-5 py-4 text-gray-600">
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <CalendarDays className="h-3.5 w-3.5 text-gray-400" />
                        {formatTanggal(item.tanggal_mulai)} -{" "}
                        {formatTanggal(item.tanggal_selesai)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      <span className="inline-flex items-center gap-1 text-xs font-medium">
                        <Users className="h-3.5 w-3.5 text-gray-400" />
                        {item.pendaftar_count ?? 0}
                      </span>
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
                          onClick={() => openEdit(item)}
                        >
                          <Pencil className="mr-1.5 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <DeleteConfirmButton
                          confirmMessage={`Hapus periode "${item.nama_periode}"?`}
                          onDelete={() => deletePeriode(item.id)}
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
                {selected ? "Edit Periode PSB" : "Tambah Periode PSB"}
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="nama_periode">Nama Periode *</Label>
                  <Input
                    id="nama_periode"
                    value={namaPeriode}
                    onChange={(e) => setNamaPeriode(e.target.value)}
                    placeholder="Gelombang 1"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tahun_ajaran">Tahun Ajaran *</Label>
                  <Input
                    id="tahun_ajaran"
                    value={tahunAjaran}
                    onChange={(e) => setTahunAjaran(e.target.value)}
                    placeholder="2027/2028"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="tanggal_mulai">Tanggal Mulai *</Label>
                  <Input
                    id="tanggal_mulai"
                    type="date"
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tanggal_selesai">Tanggal Selesai *</Label>
                  <Input
                    id="tanggal_selesai"
                    type="date"
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PeriodeStatus)}
                    className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="dibuka">Dibuka</option>
                    <option value="ditutup">Ditutup</option>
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
                  placeholder="Informasi jadwal atau keterangan periode..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="persyaratan">Persyaratan</Label>
                <Textarea
                  id="persyaratan"
                  rows={4}
                  value={persyaratan}
                  onChange={(e) => setPersyaratan(e.target.value)}
                  placeholder="Daftar persyaratan pendaftaran..."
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
