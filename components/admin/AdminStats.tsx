import Link from "next/link";
import { Users, Newspaper, Images, MessageSquare, Globe, ArrowRight } from "lucide-react";
import { NumberTicker, ScrambleText } from "./AdminEffects";

import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Pendaftar = {
  id: number;
  nomor_pendaftaran: string;
  nama_lengkap: string;
  status: string;
  tanggal_daftar: string;
};

type Berita = {
  id: number;
  judul: string;
  status: string;
  jumlah_dilihat: number;
  dibuat_pada: string;
};

const formatAngka = (value: number) =>
  new Intl.NumberFormat("id-ID").format(value);

const formatTanggal = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

const formatWaktu = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

const statusPendaftar: Record<string, string> = {
  menunggu: "Menunggu",
  diverifikasi: "Diverifikasi",
  diterima: "Diterima",
  ditolak: "Ditolak",
  daftar_ulang: "Daftar Ulang",
};

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    menunggu: "bg-amber-50 text-amber-700 ring-amber-200",
    diverifikasi: "bg-blue-50 text-blue-700 ring-blue-200",
    diterima: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    ditolak: "bg-red-50 text-red-700 ring-red-200",
    daftar_ulang: "bg-violet-50 text-violet-700 ring-violet-200",
    terbit: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    draft: "bg-gray-100 text-gray-600 ring-gray-200",
    arsip: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
        styles[status] || "bg-gray-100 text-gray-600 ring-gray-200"
      }`}
    >
      {statusPendaftar[status] ||
        status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

const card = "rounded-lg border border-slate-100 bg-white p-4 shadow-sm";

function Panel({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`${card} ${className}`}>
      <h2 className="mb-4 border-b border-slate-100 pb-3 text-sm font-bold text-slate-700"><ScrambleText text={title} /></h2>
      {children}
    </section>
  );
}

export default async function AdminStats() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Profil admin
  const { data: admin } = await supabase
    .from("admin_profiles")
    .select("nama_lengkap, role")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  // Statistik PSB
  const [
    totalPendaftar,
    menunggu,
    diverifikasi,
    diterima,
    ditolak,
    daftarUlang,
  ] = await Promise.all([
    supabase.from("psb_pendaftar").select("*", {
      count: "exact",
      head: true,
    }),
    supabase.from("psb_pendaftar").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "menunggu"),
    supabase.from("psb_pendaftar").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "diverifikasi"),
    supabase.from("psb_pendaftar").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "diterima"),
    supabase.from("psb_pendaftar").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "ditolak"),
    supabase.from("psb_pendaftar").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "daftar_ulang"),
  ]);

  // Statistik berita
  const [
    totalBerita,
    beritaTerbit,
    beritaDraft,
    beritaArsip,
    totalViews,
  ] = await Promise.all([
    supabase.from("berita").select("*", {
      count: "exact",
      head: true,
    }),
    supabase.from("berita").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "terbit"),
    supabase.from("berita").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "draft"),
    supabase.from("berita").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "arsip"),
    supabase.from("berita").select("jumlah_dilihat")
      .eq("status", "terbit"),
  ]);

  // Statistik galeri
  const [totalAlbum, albumTerbit, albumDraft] = await Promise.all([
    supabase.from("galeri_album").select("*", {
      count: "exact",
      head: true,
    }),
    supabase.from("galeri_album").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "terbit"),
    supabase.from("galeri_album").select("*", {
      count: "exact",
      head: true,
    }).eq("status", "draft"),
  ]);

  // Statistik pesan
  const [totalPesan, pesanBaru, pesanDibaca, pesanDibalas] =
    await Promise.all([
      supabase.from("kontak_pesan").select("*", {
        count: "exact",
        head: true,
      }),
      supabase.from("kontak_pesan").select("*", {
        count: "exact",
        head: true,
      }).eq("status", "baru"),
      supabase.from("kontak_pesan").select("*", {
        count: "exact",
        head: true,
      }).eq("status", "dibaca"),
      supabase.from("kontak_pesan").select("*", {
        count: "exact",
        head: true,
      }).eq("status", "dibalas"),
    ]);

  // Periode PSB
  const { data: periode } = await supabase
    .from("psb_periode")
    .select("nama_periode, tahun_ajaran, tanggal_mulai, tanggal_selesai, status")
    .eq("status", "dibuka")
    .maybeSingle();

  // Pendaftar terbaru
  const { data: pendaftarTerbaru } = await supabase
    .from("psb_pendaftar")
    .select(
      "id, nomor_pendaftaran, nama_lengkap, status, tanggal_daftar"
    )
    .order("tanggal_daftar", { ascending: false })
    .limit(6);

  // Berita terbaru
  const { data: beritaTerbaru } = await supabase
    .from("berita")
    .select("id, judul, status, jumlah_dilihat, dibuat_pada")
    .order("dibuat_pada", { ascending: false })
    .limit(5);

  // Perhitungan kunjungan berita
  const jumlahViews =
    totalViews.data?.reduce(
      (total, item) => total + (item.jumlah_dilihat || 0),
      0
    ) || 0;

  // Grafik pendaftar 7 hari terakhir
  const sekarang = new Date();

  const awalGrafik = new Date(sekarang);
  awalGrafik.setDate(sekarang.getDate() - 6);
  awalGrafik.setHours(0, 0, 0, 0);

  const { data: dataGrafik } = await supabase
    .from("psb_pendaftar")
    .select("tanggal_daftar")
    .gte("tanggal_daftar", awalGrafik.toISOString());

  const grafik = Array.from({ length: 7 }, (_, index) => {
    const tanggal = new Date(awalGrafik);
    tanggal.setDate(awalGrafik.getDate() + index);

    const key = tanggal.toLocaleDateString("en-CA");

    const jumlah =
      dataGrafik?.filter((item) =>
        item.tanggal_daftar.startsWith(key)
      ).length || 0;

    return {
      label: tanggal.toLocaleDateString("id-ID", {
        weekday: "short",
      }),
      jumlah,
    };
  });

  const maxGrafik = Math.max(
    ...grafik.map((item) => item.jumlah),
    1
  );

  const statistik = {
    pendaftar: totalPendaftar.count || 0,
    menunggu: menunggu.count || 0,
    diverifikasi: diverifikasi.count || 0,
    diterima: diterima.count || 0,
    ditolak: ditolak.count || 0,
    daftarUlang: daftarUlang.count || 0,
    berita: totalBerita.count || 0,
    beritaTerbit: beritaTerbit.count || 0,
    beritaDraft: beritaDraft.count || 0,
    beritaArsip: beritaArsip.count || 0,
    album: totalAlbum.count || 0,
    albumTerbit: albumTerbit.count || 0,
    albumDraft: albumDraft.count || 0,
    pesan: totalPesan.count || 0,
    pesanBaru: pesanBaru.count || 0,
    pesanDibaca: pesanDibaca.count || 0,
    pesanDibalas: pesanDibalas.count || 0,
  };

  const namaAdmin = admin?.nama_lengkap || user?.email || "Administrator";

  const psb = "/admin/psb/pendaftar";
  const cards = [
    { title: "Total Pendaftar", value: statistik.pendaftar, icon: Users, color: "text-[#4680ff]", href: psb },
    { title: "Total Berita", value: statistik.berita, icon: Newspaper, color: "text-emerald-500", href: "/admin/berita" },
    { title: "Album Galeri", value: statistik.album, icon: Images, color: "text-rose-500", href: "/admin/galeri" },
    { title: "Pesan Masuk", value: statistik.pesan, icon: MessageSquare, color: "text-amber-500", href: "/admin/pesan" },
  ];
  const status = [
    { label: "Menunggu", value: statistik.menunggu, color: "#f4c22b" },
    { label: "Diverifikasi", value: statistik.diverifikasi, color: "#4680ff" },
    { label: "Diterima", value: statistik.diterima, color: "#93c94e" },
    { label: "Ditolak", value: statistik.ditolak, color: "#ff5252" },
    { label: "Daftar Ulang", value: statistik.daftarUlang, color: "#7759de" },
  ];
  let sudut = 0;
  const donut = status.map((item) => {
    const awal = sudut;
    sudut += statistik.pendaftar ? (item.value / statistik.pendaftar) * 100 : 0;
    return `${item.color} ${awal}% ${sudut}%`;
  });
  const titik = grafik.map((item, i) => [20 + i * 60, 150 - (item.jumlah / maxGrafik) * 120]);
  const garis = titik.map(([x, y], i) => (i ? `C${x - 30},${titik[i - 1][1]} ${x - 30},${y} ${x},${y}` : `M${x},${y}`)).join(" ");
  const tugas = [
    { label: "Pendaftar menunggu diperiksa", value: statistik.menunggu, href: psb },
    { label: "Pesan belum dibaca", value: statistik.pesanBaru, href: "/admin/pesan" },
    { label: "Berita masih draft", value: statistik.beritaDraft, href: "/admin/berita" },
    { label: "Album masih draft", value: statistik.albumDraft, href: "/admin/galeri" },
  ];

  return (
    <div className="space-y-5">
      <div className="-mx-4 -mt-5 bg-[#4680ff] px-4 pb-20 pt-5 text-white sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <h1 className="text-2xl font-bold"><ScrambleText text="Dashboard Monitoring" duration={1500} /></h1>
        <p className="mt-1 text-sm text-white/80"><ScrambleText text={`Selamat datang, ${namaAdmin}`} /></p>
        <p className="mt-1 text-xs text-white/70">
          {periode ? `${periode.nama_periode} (${periode.tahun_ajaran}) sedang dibuka, ${formatTanggal(periode.tanggal_mulai)} sampai ${formatTanggal(periode.tanggal_selesai)}` : "Belum ada periode PSB aktif"}
        </p>
      </div>

      <div className="-mt-20 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.title} href={c.href} className={`${card} transition hover:-translate-y-1 hover:shadow-lg`}>
            <p className="text-xs text-slate-500"><ScrambleText text={c.title} /></p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-3xl font-bold text-slate-800"><NumberTicker value={c.value} /></span>
              <c.icon className={c.color} size={30} />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Tren Pendaftaran 7 Hari" className="xl:col-span-2">
          <svg viewBox="0 0 400 175" className="w-full" role="img" aria-label="Grafik pendaftar 7 hari terakhir">
            <path d={`${garis} L380,150 L20,150 Z`} fill="#4680ff" opacity="0.2" />
            <path d={garis} fill="none" stroke="#4680ff" strokeWidth="2.5" />
            {titik.map(([x, y], i) => (
              <g key={i} textAnchor="middle" fontSize="10">
                <circle cx={x} cy={y} r="3.5" fill="#4680ff" />
                <text x={x} y={y - 9} fill="#475569">{grafik[i].jumlah}</text>
                <text x={x} y="168" fill="#94a3b8">{grafik[i].label}</text>
              </g>
            ))}
          </svg>
        </Panel>

        <Panel title="Status Pendaftar">
          <div className="mx-auto grid h-36 w-36 place-items-center rounded-full" style={{ background: statistik.pendaftar ? `conic-gradient(${donut.join(",")})` : "#e2e8f0" }}>
            <div className="grid h-24 w-24 place-items-center rounded-full bg-white text-2xl font-bold text-slate-800">
              <NumberTicker value={statistik.pendaftar} />
            </div>
          </div>
          <ul className="mt-4 space-y-2 text-xs">
            {status.map((s) => (
              <li key={s.label} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                <span className="flex-1 text-slate-500">{s.label}</span>
                <b><NumberTicker value={s.value} /></b>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Berita Terbaru">
          <ul className="space-y-4 border-l-2 border-slate-100 pl-4">
            {((beritaTerbaru || []) as Berita[]).map((b) => (
              <li key={b.id} className="relative">
                <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full bg-[#4680ff]" />
                <p className="line-clamp-1 text-sm font-medium text-slate-700">{b.judul}</p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                  {formatWaktu(b.dibuat_pada)} <StatusBadge status={b.status} />
                </div>
              </li>
            ))}
          </ul>
          {!beritaTerbaru?.length && <p className="text-sm text-slate-400">Belum ada berita.</p>}
        </Panel>

        <Panel title="Konten Website">
          <p className="text-center text-4xl font-bold text-[#93c94e]"><NumberTicker value={jumlahViews} /></p>
          <p className="text-center text-xs text-slate-400">Total kunjungan berita</p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-center text-xs text-slate-500">
            <div className="rounded-lg bg-slate-50 p-3"><b className="block text-xl text-slate-800"><NumberTicker value={statistik.beritaTerbit} /></b>Berita terbit</div>
            <div className="rounded-lg bg-slate-50 p-3"><b className="block text-xl text-slate-800"><NumberTicker value={statistik.albumTerbit} /></b>Album terbit</div>
          </div>
          <Link href="/" target="_blank" className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-[#93c94e] py-2.5 text-xs font-semibold text-white">
            <Globe size={14} /> Lihat website
          </Link>
        </Panel>

        <Panel title="Perlu Ditindaklanjuti">
          <div className="space-y-2">
            {tugas.map((t) => (
              <Link key={t.label} href={t.href} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-xs text-slate-600 hover:border-[#4680ff]">
                {t.label}
                <b className="text-base text-[#4680ff]"><NumberTicker value={t.value} /></b>
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Pendaftar Terbaru">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>{["Nama", "Nomor PSB", "Tanggal", "Status", "Aksi"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {((pendaftarTerbaru || []) as Pendaftar[]).map((p) => (
                <tr key={p.id} className="hover:bg-blue-50/50">
                  <td className="p-3 font-semibold text-slate-700">{p.nama_lengkap}</td>
                  <td className="p-3">{p.nomor_pendaftaran}</td>
                  <td className="p-3">{formatTanggal(p.tanggal_daftar)}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                  <td className="p-3">
                    <Link href={`/admin/psb/${p.id}`} className="inline-flex items-center gap-1 text-[#4680ff]">Detail <ArrowRight size={12} /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!pendaftarTerbaru?.length && <p className="p-6 text-center text-sm text-slate-400">Belum ada data pendaftaran.</p>}
      </Panel>
    </div>
  );
}