"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  History,
  Loader2,
  Save,
  Upload,
} from "lucide-react";
import {
  deleteDokumenPsb,
  getDokumenSignedUrl,
  updateStatusPendaftar,
  upsertDokumenPsb,
  verifikasiDokumenPsb,
  type JenisDokumen,
  type PendaftarStatus,
  type PsbDokumen,
  type PsbPendaftar,
  type PsbRiwayatStatus,
  type VerifikasiStatus,
} from "@/app/actions/psb-pendaftar";
import { formatFileSize, formatTanggal } from "@/lib/admin/format";
import DeleteConfirmButton from "@/components/admin/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  pendaftar: PsbPendaftar;
  periodeLabel: string;
  dokumenList: PsbDokumen[];
  riwayatList: PsbRiwayatStatus[];
}

const jenisDokumenLabel: Record<JenisDokumen, string> = {
  akta_kelahiran: "Akta Kelahiran",
  kartu_keluarga: "Kartu Keluarga (KK)",
};

const verifikasiBadge: Record<VerifikasiStatus, string> = {
  menunggu: "border-amber-200 bg-amber-50 text-amber-700",
  valid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  tidak_valid: "border-red-200 bg-red-50 text-red-700",
};

export default function PendaftarDetail({
  pendaftar,
  periodeLabel,
  dokumenList,
  riwayatList,
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<PendaftarStatus>(pendaftar.status);
  const [catatanAdmin, setCatatanAdmin] = useState(pendaftar.catatan_admin ?? "");
  const [alasanPenolakan, setAlasanPenolakan] = useState(
    pendaftar.alasan_penolakan ?? ""
  );
  const [statusMsg, setStatusMsg] = useState("");
  const [statusErr, setStatusErr] = useState("");

  const [isPendingStatus, startStatusTransition] = useTransition();
  const [isPendingDoc, startDocTransition] = useTransition();
  const [, startRefresh] = useTransition();

  function refreshData() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function handleSaveStatus(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMsg("");
    setStatusErr("");

    const formData = new FormData();
    formData.set("status", status);
    formData.set("catatan_admin", catatanAdmin);
    formData.set("alasan_penolakan", alasanPenolakan);

    startStatusTransition(async () => {
      const result = await updateStatusPendaftar(pendaftar.id, formData);
      if (!result.success) {
        setStatusErr(result.message);
        return;
      }
      setStatusMsg(result.message);
      refreshData();
    });
  }

  function handleUploadDokumen(jenis: JenisDokumen, file: File | undefined) {
    if (!file) return;
    const formData = new FormData();
    formData.set("jenis_dokumen", jenis);
    formData.set("file", file);

    startDocTransition(async () => {
      const result = await upsertDokumenPsb(pendaftar.id, formData);
      if (!result.success) {
        window.alert(result.message);
        return;
      }
      refreshData();
    });
  }

  function handleVerifikasiDokumen(
    docId: number,
    newStatus: VerifikasiStatus,
    catatan: string
  ) {
    const formData = new FormData();
    formData.set("status_verifikasi", newStatus);
    formData.set("catatan_verifikasi", catatan);

    startDocTransition(async () => {
      const result = await verifikasiDokumenPsb(docId, formData);
      if (!result.success) {
        window.alert(result.message);
        return;
      }
      refreshData();
    });
  }

  async function handleOpenDokumen(docId: number) {
    const result = await getDokumenSignedUrl(docId);
    if (!result.success || !result.data?.url) {
      window.alert(result.message);
      return;
    }
    window.open(result.data.url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-7">
      <div>
        <Link
          href="/admin/psb/pendaftar"
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Data Pendaftar
        </Link>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-950">
              {pendaftar.nama_lengkap}
            </h1>
            <p className="mt-1 font-mono text-sm text-gray-500">
              {pendaftar.nomor_pendaftaran} • {periodeLabel}
            </p>
          </div>
          <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold uppercase text-gray-800">
            Status: {pendaftar.status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* BIODATA */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-gray-950">
              Biodata Calon Santri & Wali
            </h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-gray-500">Tempat, Tanggal Lahir</dt>
                <dd className="mt-0.5 font-medium text-gray-900">
                  {pendaftar.tempat_lahir}, {formatTanggal(pendaftar.tanggal_lahir)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Asal Sekolah</dt>
                <dd className="mt-0.5 font-medium text-gray-900">
                  {pendaftar.asal_sekolah}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-gray-500">Alamat Calon Santri</dt>
                <dd className="mt-0.5 font-medium text-gray-900">{pendaftar.alamat}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Nama Ayah</dt>
                <dd className="mt-0.5 font-medium text-gray-900">{pendaftar.nama_ayah}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Nama Ibu</dt>
                <dd className="mt-0.5 font-medium text-gray-900">{pendaftar.nama_ibu}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">No. HP Wali</dt>
                <dd className="mt-0.5 font-medium text-gray-900">
                  {pendaftar.no_hp_wali}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Tanggal Daftar</dt>
                <dd className="mt-0.5 font-medium text-gray-900">
                  {formatTanggal(pendaftar.tanggal_daftar, true)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-gray-500">Alamat Wali</dt>
                <dd className="mt-0.5 font-medium text-gray-900">
                  {pendaftar.alamat_wali}
                </dd>
              </div>
            </dl>
          </div>

          {/* DOKUMEN PSB */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-gray-950">
              Dokumen Persyaratan (Private Storage)
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {(["akta_kelahiran", "kartu_keluarga"] as JenisDokumen[]).map((jenis) => {
                const doc = dokumenList.find((d) => d.jenis_dokumen === jenis);
                return (
                  <div
                    key={jenis}
                    className="flex flex-col justify-between rounded-xl border border-gray-200 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-gray-900">
                          {jenisDokumenLabel[jenis]}
                        </span>
                        {doc && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              verifikasiBadge[doc.status_verifikasi]
                            }`}
                          >
                            {doc.status_verifikasi.replace("_", " ")}
                          </span>
                        )}
                      </div>

                      {doc ? (
                        <div className="mt-3 space-y-1 text-xs text-gray-600">
                          <p className="flex items-center gap-1.5 font-medium text-gray-800">
                            <FileText className="h-3.5 w-3.5" />
                            {doc.nama_file_asli}
                          </p>
                          <p>
                            {doc.mime_type} • {formatFileSize(doc.ukuran_file)}
                          </p>
                          {doc.catatan_verifikasi && (
                            <p className="text-red-600">
                              Catatan: {doc.catatan_verifikasi}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-gray-400">
                          Belum ada dokumen diunggah.
                        </p>
                      )}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                      <div className="flex flex-wrap gap-2">
                        {doc && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDokumen(doc.id)}
                          >
                            <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                            Lihat File
                          </Button>
                        )}
                        <label className="inline-flex h-8 cursor-pointer items-center rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                          <Upload className="mr-1.5 h-3.5 w-3.5" />
                          {doc ? "Ganti File" : "Unggah"}
                          <input
                            type="file"
                            accept="application/pdf,image/jpeg,image/png"
                            className="hidden"
                            disabled={isPendingDoc}
                            onChange={(e) =>
                              handleUploadDokumen(jenis, e.target.files?.[0])
                            }
                          />
                        </label>
                        {doc && (
                          <DeleteConfirmButton
                            label=""
                            confirmMessage={`Hapus ${jenisDokumenLabel[jenis]}?`}
                            onDelete={() => deleteDokumenPsb(doc.id)}
                            onSuccess={refreshData}
                          />
                        )}
                      </div>

                      {doc && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            disabled={isPendingDoc}
                            onClick={() =>
                              handleVerifikasiDokumen(doc.id, "valid", "")
                            }
                            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Valid
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            disabled={isPendingDoc}
                            onClick={() => {
                              const note = window.prompt(
                                "Alasan dokumen tidak valid:",
                                doc.catatan_verifikasi ?? ""
                              );
                              if (note === null) return;
                              handleVerifikasiDokumen(doc.id, "tidak_valid", note);
                            }}
                            className="border-red-200 text-red-600 hover:bg-red-50"
                          >
                            Tidak Valid
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* VERIFIKASI STATUS & RIWAYAT */}
        <div className="space-y-6">
          <form
            onSubmit={handleSaveStatus}
            className="space-y-4 rounded-xl border border-gray-200 bg-white p-6"
          >
            <h2 className="text-base font-semibold text-gray-950">
              Update Status Pendaftar
            </h2>

            {statusErr && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {statusErr}
              </div>
            )}
            {statusMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {statusMsg}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="status">Status Penerimaan</Label>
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

            <div className="space-y-2">
              <Label htmlFor="catatan_admin">Catatan Admin</Label>
              <Textarea
                id="catatan_admin"
                rows={2}
                value={catatanAdmin}
                onChange={(e) => setCatatanAdmin(e.target.value)}
              />
            </div>

            {status === "ditolak" && (
              <div className="space-y-2">
                <Label htmlFor="alasan_penolakan">Alasan Penolakan *</Label>
                <Textarea
                  id="alasan_penolakan"
                  rows={2}
                  value={alasanPenolakan}
                  onChange={(e) => setAlasanPenolakan(e.target.value)}
                  required
                />
              </div>
            )}

            <Button
              type="submit"
              disabled={isPendingStatus}
              className="w-full bg-gray-950 text-white hover:bg-gray-800"
            >
              {isPendingStatus ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Simpan Status
            </Button>
          </form>

          {/* RIWAYAT STATUS */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-950">
              <History className="h-4 w-4" />
              Riwayat Status
            </h2>

            {riwayatList.length === 0 ? (
              <p className="text-xs text-gray-500">Belum ada riwayat perubahan.</p>
            ) : (
              <div className="space-y-3">
                {riwayatList.map((r) => (
                  <div
                    key={r.id}
                    className="border-l-2 border-gray-200 pl-3 text-xs"
                  >
                    <p className="font-semibold capitalize text-gray-900">
                      {r.status_sebelumnya ? `${r.status_sebelumnya} → ` : ""}
                      {r.status_baru}
                    </p>
                    {r.keterangan && (
                      <p className="mt-0.5 text-gray-600">{r.keterangan}</p>
                    )}
                    <p className="mt-0.5 text-[11px] text-gray-400">
                      {formatTanggal(r.dibuat_pada, true)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
