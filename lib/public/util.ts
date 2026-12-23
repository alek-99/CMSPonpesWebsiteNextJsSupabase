import { createClient } from "@/lib/supabase/server";

export const tanggal = (t: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date(t));

export const hariIni = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

export async function urlGambar(key: string | null) {
  if (!key) return null;
  const s = await createClient();
  return s.storage.from("mansyaul-huda-public").getPublicUrl(key).data.publicUrl;
}

export async function periodeAktif() {
  const s = await createClient();
  const { data } = await s.from("psb_periode").select("*").eq("status", "dibuka").maybeSingle();
  const t = hariIni();
  return data && t >= data.tanggal_mulai && t <= data.tanggal_selesai ? data : null;
}
