"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Eye,
  GraduationCap,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import {
  createPendaftar,
  deletePendaftar,
  updatePendaftar,
  type PendaftarStatus,
  type PsbPendaftar,
} from "@/app/actions/psb-pendaftar";
import type { PsbPeriode } from "@/app/actions/psb-periode";
import { formatTanggal } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  initialData: PsbPendaftar[];
  periodes: PsbPeriode[];
}

const statusLabel: Record<PendaftarStatus, string> = {
  menunggu: "Menunggu",
  diverifikasi: "Diverifikasi",
  diterima: "Diterima",
  ditolak: "Ditolak",
  daftar_ulang: "Daftar Ulang",
};

const statusStyle: Record<PendaftarStatus, string> = {
  menunggu: "border-amber-200 bg-amber-50 text-amber-700",
  diverifikasi: "border-blue-200 bg-blue-50 text-blue-700",
  diterima: "border-emerald-200 bg-emerald-50 text-emerald-700",
  ditolak: "border-red-200 bg-red-50 text-red-700",
  daftar_ulang: "border-purple-200 bg-purple-50 text-purple-700",
};

export default function PendaftarManager({ initialData, periodes }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [periodeFilter, setPeriodeFilter] = useState("semua");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<PsbPendaftar | null>(null);

  const [periodeId, setPeriodeId] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [tempatLahir, setTempatLahir] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [alamat, setAlamat] = useState("");
  const [asalSekolah, setAsalSekolah] = useState("");
  const [namaAyah, setNamaAyah] = useState("");
  const [namaIbu, setNamaIbu] = useState("");
  const [alamatWali, setAlamatWali] = useState("");
  const [noHpWali, setNoHpWali] = useState("");
  const [status, setStatus] = useState<PendaftarStatus>("menunggu");
  const [catatanAdmin, setCatatanAdmin] = useState("");
  const [alasanPenolakan, setAlasanPenolakan] = useState("");
  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  const periodeMap = useMemo(() => {
    const map = new Map<number, string>();
    periodes.forEach((p) => map.set(p.id, `${p.nama_periode} (${p.tahun_ajaran})`));
    return map;
  }, [periodes]);

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return initialData.filter((item) => {
      const matchStatus = statusFilter === "semua" || item.status === statusFilter;
      const matchPeriode =
        periodeFilter === "semua" || String(item.periode_id) === periodeFilter;
      const matchQuery =
        item.nama_lengkap.toLowerCase().includes(q) ||
        item.nomor_pendaftaran.toLowerCase().includes(q) ||
        item.no_hp_wali.toLowerCase().includes(q) ||
        item.asal_sekolah.toLowerCase().includes(q);
      return matchStatus && matchPeriode && matchQuery;
    });
  }, [initialData, search, statusFilter, periodeFilter]);

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function openCreate() {
    const defaultPeriode =
      periodes.find((p) => p.status === "dibuka")?.id ?? periodes[0]?.id ?? "";
    setSelected(null);
    setPeriodeId(defaultPeriode ? String(defaultPeriode) : "");
    setNamaLengkap("");
    setTempatLahir("");
    setTanggalLahir("");
    setAlamat("");
    setAsalSekolah("");
    setNamaAyah("");
    setNamaIbu("");
    setAlamatWali("");
    setNoHpWali("");
    setStatus("menunggu");
    setCatatanAdmin("");
    setAlasanPenolakan("");
    setError("");
    setIsDialogOpen(true);
  }

  function openEdit(item: PsbPendaftar) {
    setSelected(item);
    setPeriodeId(String(item.periode_id));
    setNamaLengkap(item.nama_lengkap);
    setTempatLahir(item.tempat_lahir);
    setTanggalLahir(item.tanggal_lahir);
    setAlamat(item.alamat);
    setAsalSekolah(item.asal_sekolah);
    setNamaAyah(item.nama_ayah);
    setNamaIbu(item.nama_ibu);
    setAlamatWali(item.alamat_wali);
    setNoHpWali(item.no_hp_wali);
    setStatus(item.status);
    setCatatanAdmin(item.catatan_admin ?? "");
    setAlasanPenolakan(item.alasan_penolakan ?? "");
    setError("");
    setIsDialogOpen(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const formData = new FormData();
    formData.set("periode_id", periodeId);
    formData.set("nama_lengkap", namaLengkap);
    formData.set("tempat_lahir", tempatLahir);
    formData.set("tanggal_lahir", tanggalLahir);
    formData.set("alamat", alamat);
    formData.set("asal_sekolah", asalSekolah);
    formData.set("nama_ayah", namaAyah);
    formData.set("nama_ibu", namaIbu);
    formData.set("alamat_wali", alamatWali);
    formData.set("no_hp_wali", noHpWali);
    formData.set("status", status);
    formData.set("catatan_admin", catatanAdmin);
    formData.set("alasan_penolakan", alasanPenolakan);

    startTransition(async () => {
      const result = selected
        ? await updatePendaftar(selected.id, formData)
        : await createPendaftar(formData);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setIsDialogOpen(false);
      refreshData();
    });
  }

  const menungguCount = initialData.filter((d) => d.status === "menunggu").length;
  const diterimaCount = initialData.filter(
    (d) => d.status === "diterima" || d.status === "daftar_ulang"
  ).length;
  const ditolakCount = initialData.filter((d) => d.status === "ditolak").length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Dashboard</span>
            <span>/</span>
            <span>PSB</span>
            <span>/</span>
            <span className="font-medium text-gray-900">Data Pendaftar</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Data Pendaftar PSB
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola data calon santri, verifikasi dokumen, dan status penerimaan.
          </p>
        </div>

        <Button
          onClick={openCreate}
          disabled={periodes.length === 0}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Pendaftar
        </Button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Pendaftar</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {initialData.length}
              </h3>
            </div>
            <div className="rounded-lg bg-gray-100 p-3">
              <GraduationCap className="h-6 w-6 text-gray-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Menunggu</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{menungguCount}</h3>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <Clock className="h-6 w-6 text-amber-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Diterima / Daftar Ulang</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{diterimaCount}</h3>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <UserCheck className="h-6 w-6 text-emerald-700" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Ditolak</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{ditolakCount}</h3>
            </div>
            <div className="rounded-lg bg-red-50 p-3">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">Daftar Pendaftar</h2>
            <p className="mt-1 text-sm text-gray-500">
              Menampilkan {filteredData.length} dari {initialData.length} pendaftar.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={periodeFilter}
              onChange={(e) => setPeriodeFilter(e.target.value)}
              className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option value="semua">Semua Periode</option>
              {periodes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama_periode} ({p.tahun_ajaran})
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option value="semua">Semua Status</option>
              <option value="menunggu">Menunggu</option>
              <option value="diverifikasi">Diverifikasi</option>
              <option value="diterima">Diterima</option>
              <option value="daftar_ulang">Daftar Ulang</option>
              <option value="ditolak">Ditolak</option>
            </select>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Cari nama, no. daftar, HP..."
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
                <th className="px-5 py-3.5">No. Pendaftaran</th>
                <th className="px-5 py-3.5">Calon Santri</th>
                <th className="px-5 py-3.5">Periode</th>
                <th className="px-5 py-3.5">No. HP Wali</th>
                <th className="px-5 py-3.5">Tanggal Daftar</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-gray-500">
                    Belum ada data pendaftar.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-gray-900">
                      {item.nomor_pendaftaran}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-950">{item.nama_lengkap}</p>
                      <p className="text-xs text-gray-500">{item.asal_sekolah}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-600">
                      {periodeMap.get(item.periode_id) ?? "-"}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{item.no_hp_wali}</td>
                    <td className="px-5 py-4 text-xs text-gray-500">
                      {formatTanggal(item.tanggal_daftar, true)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          statusStyle[item.status]
                        }`}
                      >
                        {statusLabel[item.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/psb/pendaftar/${item.id}`}
                          className="inline-flex h-8 items-center rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <Eye className="mr-1.5 h-3.5 w-3.5" />
                          Detail & Berkas
                        </Link>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(item)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <DeleteConfirmButton
                          label=""
                          confirmMessage={`Hapus pendaftar "${item.nama_lengkap}" beserta dokumennya?`}
                          onDelete={() => deletePendaftar(item.id)}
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

      {/* DIALOG CREATE/EDIT */}
      {isDialogOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isPending) setIsDialogOpen(false);
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-950">
                {selected ? "Edit Data Pendaftar" : "Tambah Pendaftar PSB"}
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
                  <Label htmlFor="periode_id">Periode PSB *</Label>
                  <select
                    id="periode_id"
                    value={periodeId}
                    onChange={(e) => setPeriodeId(e.target.value)}
                    className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                    required
                  >
                    <option value="">-- Pilih Periode --</option>
                    {periodes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nama_periode} ({p.tahun_ajaran})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PendaftarStatus)}
                    className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                  >
                    <option value="menunggu">Menunggu</option>
                    <option value="diverifikasi">Diverifikasi</option>
                    <option value="diterima">Diterima</option>
                    <option value="daftar_ulang">Daftar Ulang</option>
                    <option value="ditolak">Ditolak</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="nama_lengkap">Nama Lengkap Santri *</Label>
                  <Input
                    id="nama_lengkap"
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="asal_sekolah">Asal Sekolah *</Label>
                  <Input
                    id="asal_sekolah"
                    value={asalSekolah}
                    onChange={(e) => setAsalSekolah(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tempat_lahir">Tempat Lahir *</Label>
                  <Input
                    id="tempat_lahir"
                    value={tempatLahir}
                    onChange={(e) => setTempatLahir(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tanggal_lahir">Tanggal Lahir *</Label>
                  <Input
                    id="tanggal_lahir"
                    type="date"
                    value={tanggalLahir}
                    onChange={(e) => setTanggalLahir(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="alamat">Alamat Santri *</Label>
                <Textarea
                  id="alamat"
                  rows={2}
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="nama_ayah">Nama Ayah *</Label>
                  <Input
                    id="nama_ayah"
                    value={namaAyah}
                    onChange={(e) => setNamaAyah(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nama_ibu">Nama Ibu *</Label>
                  <Input
                    id="nama_ibu"
                    value={namaIbu}
                    onChange={(e) => setNamaIbu(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="no_hp_wali">No. HP Wali *</Label>
                  <Input
                    id="no_hp_wali"
                    value={noHpWali}
                    onChange={(e) => setNoHpWali(e.target.value)}
                    placeholder="081234567890"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="alamat_wali">Alamat Wali *</Label>
                <Textarea
                  id="alamat_wali"
                  rows={2}
                  value={alamatWali}
                  onChange={(e) => setAlamatWali(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="catatan_admin">Catatan Admin</Label>
                  <Textarea
                    id="catatan_admin"
                    rows={2}
                    value={catatanAdmin}
                    onChange={(e) => setCatatanAdmin(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alasan_penolakan">
                    Alasan Penolakan {status === "ditolak" ? "*" : ""}
                  </Label>
                  <Textarea
                    id="alasan_penolakan"
                    rows={2}
                    value={alasanPenolakan}
                    onChange={(e) => setAlasanPenolakan(e.target.value)}
                    required={status === "ditolak"}
                  />
                </div>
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
