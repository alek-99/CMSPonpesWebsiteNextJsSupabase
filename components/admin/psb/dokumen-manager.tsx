"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Plus,
  Search,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import {
  deleteDokumenPsb,
  getDokumenSignedUrl,
  upsertDokumenPsb,
  verifikasiDokumenPsb,
  type JenisDokumen,
  type PsbDokumen,
  type VerifikasiStatus,
} from "@/app/actions/psb-pendaftar";
import { formatFileSize, formatTanggal } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface DokumenWithPendaftar extends PsbDokumen {
  pendaftar_nama: string;
  nomor_pendaftaran: string;
}

interface PendaftarOption {
  id: number;
  nama_lengkap: string;
  nomor_pendaftaran: string;
}

interface Props {
  initialData: DokumenWithPendaftar[];
  pendaftarOptions: PendaftarOption[];
}

const jenisLabel: Record<JenisDokumen, string> = {
  akta_kelahiran: "Akta Kelahiran",
  kartu_keluarga: "Kartu Keluarga",
};

const statusBadge: Record<VerifikasiStatus, string> = {
  menunggu: "border-amber-200 bg-amber-50 text-amber-700",
  valid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  tidak_valid: "border-red-200 bg-red-50 text-red-700",
};

export default function DokumenManager({ initialData, pendaftarOptions }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [pendaftarId, setPendaftarId] = useState("");
  const [jenisDokumen, setJenisDokumen] = useState<JenisDokumen>("akta_kelahiran");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();
  const [, startRefresh] = useTransition();

  const filteredData = useMemo(() => {
    const q = search.toLowerCase();
    return initialData.filter((doc) => {
      const matchStatus =
        statusFilter === "semua" || doc.status_verifikasi === statusFilter;
      const matchQuery =
        doc.pendaftar_nama.toLowerCase().includes(q) ||
        doc.nomor_pendaftaran.toLowerCase().includes(q) ||
        doc.nama_file_asli.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [initialData, search, statusFilter]);

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  async function handleOpen(docId: number) {
    const result = await getDokumenSignedUrl(docId);
    if (!result.success || !result.data?.url) {
      window.alert(result.message);
      return;
    }
    window.open(result.data.url, "_blank", "noopener,noreferrer");
  }

  function handleVerify(docId: number, status: VerifikasiStatus, currentNote: string | null) {
    let note = "";
    if (status === "tidak_valid") {
      const promptRes = window.prompt(
        "Masukkan alasan dokumen tidak valid:",
        currentNote ?? ""
      );
      if (promptRes === null) return;
      note = promptRes;
    }

    const formData = new FormData();
    formData.set("status_verifikasi", status);
    formData.set("catatan_verifikasi", note);

    startTransition(async () => {
      const result = await verifikasiDokumenPsb(docId, formData);
      if (!result.success) {
        window.alert(result.message);
        return;
      }
      refreshData();
    });
  }

  function handleUploadSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const pid = Number(pendaftarId);
    if (!pid || !file) {
      setError("Pilih pendaftar dan file dokumen.");
      return;
    }

    const formData = new FormData();
    formData.set("jenis_dokumen", jenisDokumen);
    formData.set("file", file);

    startTransition(async () => {
      const result = await upsertDokumenPsb(pid, formData);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setIsUploadOpen(false);
      setFile(null);
      refreshData();
    });
  }

  const menungguCount = initialData.filter((d) => d.status_verifikasi === "menunggu").length;
  const validCount = initialData.filter((d) => d.status_verifikasi === "valid").length;
  const invalidCount = initialData.filter(
    (d) => d.status_verifikasi === "tidak_valid"
  ).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Dashboard</span>
            <span>/</span>
            <span>PSB</span>
            <span>/</span>
            <span className="font-medium text-gray-900">Dokumen PSB</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950">
            Dokumen Persyaratan PSB
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Verifikasi akta kelahiran dan kartu keluarga calon santri (private storage).
          </p>
        </div>

        <Button
          onClick={() => {
            setPendaftarId(pendaftarOptions[0]?.id ? String(pendaftarOptions[0].id) : "");
            setFile(null);
            setError("");
            setIsUploadOpen(true);
          }}
          disabled={pendaftarOptions.length === 0}
          className="h-10 bg-gray-950 px-5 text-white hover:bg-gray-800"
        >
          <Plus className="mr-2 h-4 w-4" />
          Unggah Dokumen
        </Button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Dokumen</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">
                {initialData.length}
              </h3>
            </div>
            <div className="rounded-lg bg-gray-100 p-3">
              <FileCheck2 className="h-6 w-6 text-gray-700" />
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
              <p className="text-sm font-medium text-gray-500">Valid</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{validCount}</h3>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-700" />
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Tidak Valid</p>
              <h3 className="mt-2 text-3xl font-bold text-gray-950">{invalidCount}</h3>
            </div>
            <div className="rounded-lg bg-red-50 p-3">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-gray-950">Daftar Dokumen</h2>
            <p className="mt-1 text-sm text-gray-500">
              Menampilkan {filteredData.length} dari {initialData.length} dokumen.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option value="semua">Semua Status</option>
              <option value="menunggu">Menunggu</option>
              <option value="valid">Valid</option>
              <option value="tidak_valid">Tidak Valid</option>
            </select>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Cari pendaftar atau file..."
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
                <th className="px-5 py-3.5">Pendaftar</th>
                <th className="px-5 py-3.5">Jenis Dokumen</th>
                <th className="px-5 py-3.5">File</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Diunggah</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
                    Belum ada dokumen PSB.
                  </td>
                </tr>
              ) : (
                filteredData.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/psb/pendaftar/${doc.pendaftar_id}`}
                        className="font-medium text-gray-950 hover:underline"
                      >
                        {doc.pendaftar_nama}
                      </Link>
                      <p className="font-mono text-xs text-gray-500">
                        {doc.nomor_pendaftaran}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {jenisLabel[doc.jenis_dokumen]}
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-600">
                      <p className="font-medium text-gray-900">{doc.nama_file_asli}</p>
                      <p>
                        {doc.mime_type} • {formatFileSize(doc.ukuran_file)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          statusBadge[doc.status_verifikasi]
                        }`}
                      >
                        {doc.status_verifikasi.replace("_", " ")}
                      </span>
                      {doc.catatan_verifikasi && (
                        <p className="mt-1 text-xs text-red-600">
                          {doc.catatan_verifikasi}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500">
                      {formatTanggal(doc.dibuat_pada, true)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpen(doc.id)}
                        >
                          <ExternalLink className="mr-1 h-3.5 w-3.5" />
                          Lihat
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleVerify(doc.id, "valid", null)}
                          className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        >
                          Valid
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() =>
                            handleVerify(doc.id, "tidak_valid", doc.catatan_verifikasi)
                          }
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          Tolak
                        </Button>
                        <DeleteConfirmButton
                          label=""
                          confirmMessage="Hapus dokumen ini?"
                          onDelete={() => deleteDokumenPsb(doc.id)}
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

      {/* UPLOAD DIALOG */}
      {isUploadOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isPending) setIsUploadOpen(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-950">
                Unggah Dokumen PSB
              </h3>
              <button
                type="button"
                disabled={isPending}
                onClick={() => setIsUploadOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="pendaftar_id">Calon Santri *</Label>
                <select
                  id="pendaftar_id"
                  value={pendaftarId}
                  onChange={(e) => setPendaftarId(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                  required
                >
                  {pendaftarOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nomor_pendaftaran} - {p.nama_lengkap}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="jenis_dokumen">Jenis Dokumen *</Label>
                <select
                  id="jenis_dokumen"
                  value={jenisDokumen}
                  onChange={(e) => setJenisDokumen(e.target.value as JenisDokumen)}
                  className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                >
                  <option value="akta_kelahiran">Akta Kelahiran</option>
                  <option value="kartu_keluarga">Kartu Keluarga</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="doc_file">File (PDF/JPG/PNG, maks 5 MB) *</Label>
                <Input
                  id="doc_file"
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => setIsUploadOpen(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-gray-950 text-white hover:bg-gray-800"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Unggah
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
