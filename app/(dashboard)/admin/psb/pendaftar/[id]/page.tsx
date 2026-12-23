import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";
import PendaftarDetail from "@/components/admin/psb/pendaftar-detail";
import type {
  PsbDokumen,
  PsbPendaftar,
  PsbRiwayatStatus,
} from "@/app/actions/psb-pendaftar";

export const metadata = {
  title: "Detail Pendaftar PSB | Admin Mansyaul Huda",
};

export default async function PsbPendaftarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const pendaftarId = Number(id);

  if (!Number.isInteger(pendaftarId) || pendaftarId <= 0) {
    notFound();
  }

  const supabase = await createClient();
  const [{ data: pendaftar, error }, { data: docs }, { data: riwayat }] =
    await Promise.all([
      supabase.from("psb_pendaftar").select("*").eq("id", pendaftarId).single(),
      supabase
        .from("psb_dokumen")
        .select("*")
        .eq("pendaftar_id", pendaftarId)
        .order("id", { ascending: true }),
      supabase
        .from("psb_riwayat_status")
        .select("*")
        .eq("pendaftar_id", pendaftarId)
        .order("dibuat_pada", { ascending: false }),
    ]);

  if (error || !pendaftar) {
    notFound();
  }

  const { data: periode } = await supabase
    .from("psb_periode")
    .select("nama_periode, tahun_ajaran")
    .eq("id", pendaftar.periode_id)
    .maybeSingle();

  const periodeLabel = periode
    ? `${periode.nama_periode} (${periode.tahun_ajaran})`
    : "-";

  return (
    <PendaftarDetail
      pendaftar={pendaftar as PsbPendaftar}
      periodeLabel={periodeLabel}
      dokumenList={(docs ?? []) as PsbDokumen[]}
      riwayatList={(riwayat ?? []) as PsbRiwayatStatus[]}
    />
  );
}
