
import { createClient } from "@/lib/supabase/server";

const BUCKET = "mansyaul-huda-public";

/**
 * Membuat public URL dari Supabase Storage.
 */
function getPublicUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  objectKey: string | null
): string | null {
  if (!objectKey) return null;

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(objectKey);

  return data.publicUrl;
}

/**
 * Mengambil seluruh pengaturan website.
 */
export async function getPengaturan(): Promise<Record<string, string>> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("pengaturan_website")
    .select("kunci, nilai");

  if (error) {
    console.error("Gagal mengambil pengaturan website:", error.message);
    return {};
  }

  return Object.fromEntries(
    (data ?? []).map((r) => [r.kunci, r.nilai ?? ""])
  );
}

/**
 * Mengambil data utama halaman beranda.
 * Meliputi periode PSB, sambutan, dan berita terbaru.
 */
export async function getBeranda() {
  const supabase = await createClient();

  const [periode, profil, berita] = await Promise.all([
    // Periode PSB yang sedang dibuka
    supabase
      .from("psb_periode")
      .select(
        "nama_periode, tahun_ajaran, tanggal_mulai, tanggal_selesai"
      )
      .eq("status", "dibuka")
      .maybeSingle(),

    // Sambutan pondok pesantren
    supabase
      .from("profil_ponpes")
      .select("judul, konten")
      .eq("jenis", "sambutan")
      .maybeSingle(),

    // Berita terbaru yang sudah diterbitkan
    supabase
      .from("berita")
      .select(`
        id,
        judul,
        slug,
        ringkasan,
        gambar_utama_key,
        gambar_alt,
        diterbitkan_pada
      `)
      .eq("status", "terbit")
      .order("diterbitkan_pada", { ascending: false })
      .limit(6),
  ]);

  if (periode.error) {
    console.error("Gagal mengambil periode PSB:", periode.error.message);
  }

  if (profil.error) {
    console.error("Gagal mengambil sambutan:", profil.error.message);
  }

  if (berita.error) {
    console.error("Gagal mengambil berita:", berita.error.message);
  }

  return {
    periode: periode.data,
    sambutan: profil.data,

    berita: (berita.data ?? []).map((b) => ({
      ...b,
      gambar: getPublicUrl(supabase, b.gambar_utama_key),
    })),
  };
}

/**
 * Mengambil foto galeri untuk halaman beranda.
 *
 * Ketentuan:
 * - Foto berstatus terbit.
 * - Album berstatus terbit.
 * - Maksimal 8 foto.
 * - Diurutkan berdasarkan urutan foto.
 */
export async function getGaleriBeranda() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("galeri_foto")
    .select(`
      id,
      album_id,
      judul,
      deskripsi,
      alt_text,
      object_key,
      urutan,
      galeri_album!inner (
        id,
        judul,
        slug,
        status
      )
    `)
    .eq("status", "terbit")
    .eq("galeri_album.status", "terbit")
    .order("urutan", { ascending: true })
    .limit(8);

  if (error) {
    console.error("Gagal mengambil galeri beranda:", error.message);
    return [];
  }

  return (data ?? []).map((foto) => ({
    id: foto.id,
    album_id: foto.album_id,
    judul: foto.judul,
    deskripsi: foto.deskripsi,
    alt_text: foto.alt_text,
    object_key: foto.object_key,
    urutan: foto.urutan,

    album: foto.galeri_album,

    gambar: getPublicUrl(supabase, foto.object_key),
  }));
}
