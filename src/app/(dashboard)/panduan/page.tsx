"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Volume2,
  ExternalLink,
  MessageCircle,
  Smartphone,
  Coins,
  Scissors,
  Printer,
  Package,
  History,
  ShieldCheck,
  ArrowRight,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface GuideItem {
  id: string;
  category: "notifikasi" | "keuangan" | "operasional" | "akun";
  question: string;
  icon: any;
  summary: string;
  routeHref: string;
  routeLabel: string;
  content: {
    steps: { title: string; desc: string }[];
    notes?: string[];
    audioPreview?: boolean;
  };
}

const GUIDES: GuideItem[] = [
  {
    id: "notifikasi",
    category: "notifikasi",
    question: "Bagaimana cara memasang aplikasi di HP dan mengaktifkan nada dering notifikasi?",
    icon: Smartphone,
    summary: "Panduan install ke layar utama (PWA) di Android/iPhone serta menyalakan suara dering transaksi.",
    routeHref: "/settings",
    routeLabel: "Buka Pengaturan Notifikasi",
    content: {
      audioPreview: true,
      steps: [
        {
          title: "Pasang ke Layar Utama Handphone (PWA)",
          desc: "• Android (Chrome): Buka jjsmanage.toserbaselamat.id di Chrome > klik titik tiga di kanan atas > pilih 'Instal Aplikasi' atau 'Tambahkan ke Layar Utama'.\n• iPhone / iPad (Safari): Buka di Safari > ketuk tombol Share (kotak panah ke atas) > pilih 'Add to Home Screen' (Tambahkan ke Layar Utama).",
        },
        {
          title: "Izinkan Notifikasi di Pengaturan",
          desc: "Buka aplikasi dari layar utama HP Anda, buka menu Pengaturan, lalu klik tombol 'Aktifkan Notifikasi di HP Ini'. Saat browser meminta izin, wajib pilih 'Izinkan' (Allow).",
        },
        {
          title: "Pilih Nada Dering",
          desc: "Di menu Pengaturan, tersedia 3 nada dering yang bisa dipilih: Kasir Cuan (suara koin masuk), Chime Harmoni (melodi marimba lembut), dan Bell Ding (dentang bel klasik).",
        },
        {
          title: "Kapan Notifikasi Masuk?",
          desc: "HP Anda otomatis bergetar dan berbunyi setiap kali admin menginput penjualan produk Anda, ada tabungan masuk, rincian potongan dicatat, atau stiker barcode produk Anda selesai dicetak.",
        },
      ],
      notes: [
        "Pastikan volume HP tidak dalam keadaan hening/mute agar dering terdengar jelas saat ada penjualan.",
        "Untuk HP Xiaomi, Oppo, Vivo, pastikan izin 'Notifikasi Layar Kunci' diaktifkan di setelan aplikasi browser HP Anda.",
      ],
    },
  },
  {
    id: "saldo",
    category: "keuangan",
    question: "Bagaimana cara mengecek saldo penjualan dan sisa produk?",
    icon: Coins,
    summary: "Melihat total omset harian, produk terjual, sisa produk, dan keuntungan hak suplier.",
    routeHref: "/deposits",
    routeLabel: "Lihat Saldo Penjualan",
    content: {
      steps: [
        {
          title: "Buka Menu Saldo",
          desc: "Menu Saldo menampilkan ringkasan rekapitulasi penjualan harian produk konsinyasi Anda.",
        },
        {
          title: "Filter Tanggal",
          desc: "Gunakan pilihan tanggal di bagian atas jika ingin memeriksa penjualan hari kemarin atau tanggal sebelumnya.",
        },
        {
          title: "Kolom Titip, Terjual, dan Sisa",
          desc: "Perhatikan rincian kolom: Titip (jumlah barang awal), Terjual (jumlah laku), dan Sisa (jumlah produk yang belum terjual). Total laba bersih yang Anda peroleh terhitung otomatis sesuai harga setor.",
        },
      ],
    },
  },
  {
    id: "potongan",
    category: "keuangan",
    question: "Apa saja rincian potongan biaya di menu Potongan?",
    icon: Scissors,
    summary: "Penjelasan biaya cetak barcode, service charge penanganan etalase, dan kukuluban.",
    routeHref: "/potongan",
    routeLabel: "Cek Rincian Potongan",
    content: {
      steps: [
        {
          title: "Potongan Barcode",
          desc: "Biaya cetak stiker barcode produk yang dicetak admin toko untuk ditempel di kemasan kue Anda.",
        },
        {
          title: "Service Charge (S.Charge)",
          desc: "Biaya operasional toko untuk penataan etalase, kebersihan, pendingin, dan pelayanan kasir.",
        },
        {
          title: "Kukuluban",
          desc: "Penyesuaian biaya operasional atau penanganan khusus yang telah disepakati bersama pihak toko.",
        },
        {
          title: "Filter Rentang Tanggal",
          desc: "Anda dapat memilih rentang tanggal (Dari - Hingga) untuk memantau akumulasi total potongan dalam 1 minggu atau 1 bulan.",
        },
      ],
    },
  },
  {
    id: "barcode",
    category: "operasional",
    question: "Mengapa produk harus ditempel barcode dan bagaimana cara mencetaknya?",
    icon: Printer,
    summary: "Pentingnya barcode scanner kasir dan cara membuat stiker label sebelum kirim barang.",
    routeHref: "/cetak",
    routeLabel: "Buka Halaman Cetak",
    content: {
      steps: [
        {
          title: "Fungsi Barcode",
          desc: "Barcode menjamin setiap produk yang di-scan di kasir langsung tercatat akurat ke akun Anda tanpa resiko kasir salah menghitung atau tertukar dengan produk mitra lain.",
        },
        {
          title: "Cara Cetak Stiker",
          desc: "Masuk ke menu Cetak > pilih produk kue Anda > masukkan jumlah lembar stiker yang dibutuhkan > klik Cetak. Label dicetak ke printer stiker label (ukuran 50x30 mm).",
        },
        {
          title: "Penempelan Label",
          desc: "Tempelkan stiker pada kemasan produk di posisi yang rata dan mudah dijangkau scanner kasir.",
        },
      ],
      notes: [
        "Pastikan cetakan garis barcode tajam dan tidak buram agar alat scan kasir bisa membaca dalam 1 detik.",
      ],
    },
  },
  {
    id: "tabungan",
    category: "keuangan",
    question: "Bagaimana cara kerja tabungan mitra dan kapan bisa dicairkan?",
    icon: Coins,
    summary: "Penyisihan tabungan otomatis dari hasil penjualan untuk simpanan berkala mitra.",
    routeHref: "/savings",
    routeLabel: "Cek Saldo Tabungan",
    content: {
      steps: [
        {
          title: "Penyisihan Otomatis",
          desc: "Sistem menyisihkan nominal tabungan (standar Rp 10.000 atau sesuai ketentuan) setiap kali transaksi penjualan Anda diproses.",
        },
        {
          title: "Memantau Saldo Tabungan",
          desc: "Di menu Tabungan, Anda dapat melihat total akumulasi tabungan yang sudah terkumpul beserta tanggal pencatatannya.",
        },
        {
          title: "Pencairan Tabungan",
          desc: "Tabungan yang terkumpul dapat dicairkan secara berkala sesuai jadwal pencairan tabungan toko bersama pengelola.",
        },
      ],
    },
  },
  {
    id: "produk",
    category: "operasional",
    question: "Bagaimana cara memeriksa harga setor dan menambah produk baru?",
    icon: Package,
    summary: "Memastikan harga beli toko (harga setor Anda) dan harga jual ke konsumen sudah sesuai.",
    routeHref: "/produk",
    routeLabel: "Lihat Daftar Produk",
    content: {
      steps: [
        {
          title: "Cek Daftar Produk",
          desc: "Di menu Produk, Anda dapat melihat seluruh varian kue Anda yang sudah didaftarkan di sistem toko.",
        },
        {
          title: "Verifikasi Harga Setor",
          desc: "Pastikan harga setor (hak yang Anda terima per bungkus) dan harga jual etalase sudah sesuai perjanjian bagi hasil.",
        },
        {
          title: "Tambah Produk Baru",
          desc: "Jika ingin memasukkan produk kue baru, silakan hubungi admin toko agar didaftarkan ke sistem dan dibuatkan kode barcodenya.",
        },
      ],
    },
  },
  {
    id: "payouts",
    category: "keuangan",
    question: "Bagaimana cara mengecek riwayat transfer bagi hasil penjualan?",
    icon: History,
    summary: "Catatan pencairan dana penjualan yang sudah ditransfer oleh admin ke rekening mitra.",
    routeHref: "/payouts",
    routeLabel: "Lihat Riwayat Transfer",
    content: {
      steps: [
        {
          title: "Proses Transfer Kasir",
          desc: "Admin toko akan mentransfer dana hasil penjualan bersih ke rekening bank atau dompet digital Anda sesuai periode pencairan.",
        },
        {
          title: "Bukti dan Riwayat",
          desc: "Buka menu Riwayat untuk melihat tanggal transfer, nominal pembayaran, nomor rekening tujuan, dan status pencairan.",
        },
      ],
    },
  },
  {
    id: "akun",
    category: "akun",
    question: "Bagaimana cara mengganti username dan password akun saya?",
    icon: ShieldCheck,
    summary: "Wajib ganti sandi awal agar kerahasiaan data penjualan dan saldo Anda tetap aman.",
    routeHref: "/settings",
    routeLabel: "Ganti Password",
    content: {
      steps: [
        {
          title: "Buka Menu Pengaturan",
          desc: "Masuk ke menu Pengaturan > bagian Informasi Login.",
        },
        {
          title: "Isi Username & Password Baru",
          desc: "Masukkan username yang diinginkan dan password baru, lalu klik tombol 'Simpan Perubahan'.",
        },
        {
          title: "Jaga Kerahasiaan Sandi",
          desc: "Jangan berikan password Anda kepada pihak lain agar catatan omset dan saldo Anda tetap aman.",
        },
      ],
    },
  },
];

export default function PanduanPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<string>("semua");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    notifikasi: true,
    saldo: true,
  });
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handlePlaySound = (filename: string) => {
    try {
      setPlayingAudio(filename);
      const audio = new Audio(`/sounds/${filename}`);
      audio.currentTime = 0;
      audio.play().catch(() => { });
      audio.onended = () => setPlayingAudio(null);
    } catch {
      setPlayingAudio(null);
    }
  };

  const filteredGuides = GUIDES.filter((item) => {
    const matchesTab = activeTab === "semua" || item.category === activeTab;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      item.question.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.content.steps.some(
        (s) => s.title.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
      );
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Panduan Suplier
          </h2>
          <p className="text-muted-foreground font-medium text-xs sm:text-sm">
            Petunjuk penggunaan fitur dan operasional mitra Jajanan Subuh Sukabumi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://wa.me/6281234567890?text=Halo%20Admin%20JjsManage,%20saya%20mitra%20suplier%20ingin%20bertanya"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="outline"
              size="sm"
              className="h-10 text-xs font-bold border-border hover:bg-muted text-foreground rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              Tanya Admin WA
              <ExternalLink className="w-3 h-3 text-muted-foreground" />
            </Button>
          </a>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari topik (notifikasi, saldo, potongan, barcode)..."
            className="pl-10 h-11 bg-card border border-border text-foreground placeholder:text-muted-foreground rounded-xl font-medium text-sm focus-visible:ring-emerald-500/50"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "semua", label: "Semua" },
            { id: "notifikasi", label: "Notifikasi & HP" },
            { id: "keuangan", label: "Saldo & Keuangan" },
            { id: "operasional", label: "Barcode & Produk" },
            { id: "akun", label: "Akun" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${activeTab === tab.id
                  ? "bg-emerald-600 text-white border-emerald-500"
                  : "bg-muted hover:bg-muted/80 text-foreground border-border"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Panduan / FAQ Cards */}
      <div className="space-y-3">
        {filteredGuides.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border p-6">
            <p className="text-muted-foreground text-sm">Tidak ada panduan yang cocok dengan pencarian.</p>
          </div>
        ) : (
          filteredGuides.map((item) => {
            const isOpen = !!openIds[item.id];
            const Icon = item.icon;

            return (
              <Card
                key={item.id}
                className="border-border bg-card shadow-xs rounded-2xl overflow-hidden transition-all"
              >
                <div
                  onClick={() => toggleItem(item.id)}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-muted/40 transition-colors select-none"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center text-emerald-500 dark:text-emerald-400 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-foreground leading-snug">
                        {item.question}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{item.summary}</p>
                    </div>
                  </div>

                  <div className="shrink-0 text-muted-foreground pl-2">
                    {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {isOpen && (
                  <div className="px-4 sm:px-6 pb-5 pt-1 border-t border-border space-y-4 text-xs sm:text-sm">
                    {/* Audio Preview Box untuk Nada Dering */}
                    {item.content.audioPreview && (
                      <div className="p-3.5 rounded-xl bg-muted/30 border border-border space-y-2.5">
                        <div className="flex items-center gap-2 text-foreground font-bold text-xs">
                          <Volume2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                          <span>Pilihan Nada Dering Notifikasi:</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {[
                            { name: "Kasir Cuan", desc: "Ting-ting koin laku", file: "cuan.wav" },
                            { name: "Chime Harmoni", desc: "Melodi lembut", file: "chime.wav" },
                            { name: "Bell Ding", desc: "Dentang bel klasik", file: "bell.wav" },
                          ].map((sound) => (
                            <button
                              key={sound.file}
                              type="button"
                              onClick={() => handlePlaySound(sound.file)}
                              className={`p-2.5 rounded-lg border text-left flex items-center justify-between cursor-pointer transition-colors ${playingAudio === sound.file
                                  ? "bg-emerald-500/20 border-emerald-500 text-foreground"
                                  : "bg-card border-border hover:bg-muted text-foreground"
                                }`}
                            >
                              <div>
                                <p className="font-bold text-xs">{sound.name}</p>
                                <p className="text-[11px] text-muted-foreground">{sound.desc}</p>
                              </div>
                              <Volume2
                                className={`w-3.5 h-3.5 shrink-0 ${playingAudio === sound.file ? "text-emerald-500 dark:text-emerald-400 animate-pulse" : "text-muted-foreground"
                                  }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Step-by-step List */}
                    <div className="space-y-2.5 pt-1">
                      {item.content.steps.map((step, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <span className="w-5 h-5 rounded-md bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <div className="space-y-0.5">
                            <p className="font-bold text-foreground text-xs sm:text-sm">{step.title}</p>
                            <p className="text-muted-foreground text-xs whitespace-pre-line leading-relaxed">
                              {step.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Notes Box */}
                    {item.content.notes && item.content.notes.length > 0 && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-700 dark:text-amber-200/90">
                        <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <ul className="space-y-1 list-disc list-inside">
                          {item.content.notes.map((note, i) => (
                            <li key={i}>{note}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Link ke halaman terkait */}
                    <div className="pt-2 flex justify-end">
                      <Link href={item.routeHref}>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-8 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-600 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {item.routeLabel}
                          <ArrowRight className="w-3 h-3" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Box Bantuan Admin */}
      <div className="p-5 rounded-2xl bg-card border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h4 className="text-sm font-bold text-foreground">Ada pertanyaan lain yang belum terjawab?</h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Admin toko Jajanan Subuh siap membantu kendala produk, akun, atau transaksi Anda.
          </p>
        </div>
        <a
          href="https://wa.me/6285872358902?text=Halo%20Admin%20JjsManage,%20saya%20mitra%20ingin%20bertanya"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto"
        >
          <Button
            size="sm"
            className="w-full sm:w-auto h-10 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Hubungi Admin di WhatsApp
          </Button>
        </a>
      </div>
    </div>
  );
}
