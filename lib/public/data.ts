import { createClient } from "@/lib/supabase/server";

export async function getPengaturan(): Promise<Record<string, string>> {
  const supabase = await createClient();
  const { data } = await supabase.from("pengaturan_website").select("kunci, nilai");
  return Object.fromEntries((data ?? []).map((r) => [r.kunci, r.nilai ?? ""]));
}

export async function getBeranda() {
  const supabase = await createClient();
  const [periode, profil, berita] = await Promise.all([
    supabase.from("psb_periode")
      .select("nama_periode, tahun_ajaran, tanggal_mulai, tanggal_selesai")
      .eq("status", "dibuka").maybeSingle(),
    supabase.from("profil_ponpes")
      .select("judul, konten").eq("jenis", "sambutan").maybeSingle(),
    supabase.from("berita")
      .select("id, judul, slug, ringkasan, gambar_utama_key, gambar_alt, diterbitkan_pada")
      .eq("status", "terbit")
      .order("diterbitkan_pada", { ascending: false })
      .limit(6),
  ]);

  return {
    periode: periode.data,
    sambutan: profil.data,
    berita: (berita.data ?? []).map((b) => ({
      ...b,
      gambar: b.gambar_utama_key
        ? supabase.storage.from("mansyaul-huda-public")
            .getPublicUrl(b.gambar_utama_key).data.publicUrl
        : null,
    })),
  };
}
