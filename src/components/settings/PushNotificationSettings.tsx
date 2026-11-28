"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { usePushNotification } from "@/hooks/use-push-notification";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BellRing,
  BellOff,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Send,
  Loader2,
  Info,
  Users,
  RefreshCw,
  Volume2
} from "lucide-react";

const SOUND_OPTIONS = [
  {
    id: "/sounds/cuan.wav",
    name: "Kasir Cuan",
    desc: "Ting-ting koin laku"
  },
  {
    id: "/sounds/chime.wav",
    name: "Chime Harmoni",
    desc: "Melodi lembut"
  },
  {
    id: "/sounds/bell.wav",
    name: "Bell Ding",
    desc: "Dentang bel klasik"
  },
];

export function PushNotificationSettings({ userRole, isDemo = false }: { userRole?: string; isDemo?: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<{ supplierDevices: number; adminDevices: number } | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [sendingSelf, setSendingSelf] = useState(false);
  const [selectedSound, setSelectedSound] = useState<string>("/sounds/cuan.wav");
  const [playingSoundId, setPlayingSoundId] = useState<string | null>(null);

  const isAdmin = userRole?.toUpperCase() === "ADMIN";

  const {
    isSupported,
    isSubscribed,
    permission,
    isLoading,
    subscribe,
    unsubscribe,
    sendTestNotification,
  } = usePushNotification();

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;
    try {
      setLoadingStats(true);
      const res = await fetch("/api/push/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      // ignore
    } finally {
      setLoadingStats(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("jjs-notification-sound");
      if (saved) setSelectedSound(saved);
    } catch (e) { }

    if (isAdmin) {
      fetchStats();
    }
  }, [isAdmin, fetchStats]);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playPreviewSound = (soundUrl: string) => {
    setPlayingSoundId(soundUrl);
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      const audio = new Audio(soundUrl);
      audioRef.current = audio;
      audio.volume = 1.0;
      audio.currentTime = 0;

      audio.onended = () => {
        setPlayingSoundId(null);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn("Audio playback error:", err);
          setPlayingSoundId(null);
        });
      }

      setTimeout(() => {
        setPlayingSoundId((curr) => (curr === soundUrl ? null : curr));
      }, 2500);
    } catch (e) {
      console.error("Audio play error:", e);
      setPlayingSoundId(null);
    }
  };

  const handleSelectSound = (soundUrl: string) => {
    setSelectedSound(soundUrl);
    try {
      localStorage.setItem("jjs-notification-sound", soundUrl);
    } catch (e) { }
    playPreviewSound(soundUrl);
    const chosen = SOUND_OPTIONS.find((s) => s.id === soundUrl);
    if (chosen) {
      toast.success(`Nada dering diatur ke ${chosen.name}`);
    }
  };

  const handleSendToAllSuppliers = async () => {
    setSendingBroadcast(true);
    try {
      await sendTestNotification("suppliers");
      fetchStats();
    } finally {
      setSendingBroadcast(false);
    }
  };

  const handleSendToSelf = async () => {
    setSendingSelf(true);
    try {
      await sendTestNotification("self");
    } finally {
      setSendingSelf(false);
    }
  };

  return (
    <Card className="border-border bg-card shadow-sm rounded-3xl overflow-hidden">
      <CardHeader className="border-b border-border bg-muted/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center text-xl font-bold text-foreground">
              <Smartphone className="w-6 h-6 mr-3 text-emerald-500 dark:text-emerald-400" /> Push Notifikasi Handphone
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {isAdmin
                ? "Kelola dan uji pengiriman notifikasi otomatis langsung ke handphone para suplier / mitra."
                : "Aktifkan notifikasi langsung ke layar handphone saat ada transaksi, tabungan, potongan, saldo, dan cetak barcode."}
            </CardDescription>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 dark:text-emerald-400 text-xs font-bold">
                <Users className="w-3.5 h-3.5" />
                <span>
                  {loadingStats ? "..." : `${stats?.supplierDevices ?? 0} HP Suplier Aktif`}
                </span>
              </div>
              <button
                type="button"
                onClick={fetchStats}
                disabled={loadingStats}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all cursor-pointer"
                title="Muat ulang status perangkat"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingStats ? "animate-spin" : ""}`} />
              </button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {!mounted ? (
          <div className="flex items-center justify-center p-8 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span className="text-sm">Memuat status notifikasi...</span>
          </div>
        ) : !isSupported ? (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 text-amber-500 dark:text-amber-400 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold">Browser tidak mendukung Push Notifikasi</p>
              <p className="mt-1 text-xs text-amber-600/80 dark:text-amber-300/80">
                Gunakan browser Google Chrome di Android atau buka via Safari di iOS (dengan menambahkan web ini ke Home Screen: Share → Add to Home Screen).
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Status indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-border bg-muted/30 space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status Perangkat Ini</div>
                <div className="flex items-center gap-2 font-medium text-sm">
                  {isSubscribed ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        Notifikasi Aktif
                      </span>
                    </>
                  ) : (
                    <>
                      <BellOff className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Belum Diaktifkan</span>
                    </>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-border bg-muted/30 space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Izin Browser</div>
                <div className="flex items-center gap-2 font-medium text-sm capitalize">
                  {permission === "granted" ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">Diizinkan (Granted)</span>
                  ) : permission === "denied" ? (
                    <span className="text-rose-500 dark:text-rose-400 font-bold">Ditolak (Blocked)</span>
                  ) : (
                    <span className="text-muted-foreground">Belum Diminta (Default)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Pilihan Nada Dering Notifikasi */}
            <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-muted/30 border border-border space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-foreground font-bold text-xs sm:text-sm">
                  <Volume2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                  <span>Pilihan Nada Dering Notifikasi:</span>
                </div>
                <span className="text-[11px] text-muted-foreground hidden sm:inline">
                  Klik untuk memilih & dengarkan
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {SOUND_OPTIONS.map((snd) => {
                  const isSelected = selectedSound === snd.id;
                  const isPlaying = playingSoundId === snd.id;

                  return (
                    <button
                      key={snd.id}
                      type="button"
                      onClick={() => handleSelectSound(snd.id)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-colors ${isSelected
                        ? "bg-emerald-500/15 border-emerald-500/50 text-foreground"
                        : "bg-card border-border hover:bg-muted text-foreground"
                        }`}
                    >
                      <div>
                        <p className={`font-bold text-xs sm:text-sm ${isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"}`}>
                          {snd.name}
                        </p>
                        <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">{snd.desc}</p>
                      </div>
                      <Volume2
                        className={`w-4 h-4 shrink-0 transition-all ${isPlaying
                          ? "text-emerald-500 dark:text-emerald-400 animate-pulse scale-110"
                          : isSelected
                            ? "text-emerald-500 dark:text-emerald-400"
                            : "text-muted-foreground"
                          }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              {!isSubscribed ? (
                <Button
                  onClick={subscribe}
                  disabled={isLoading || isDemo}
                  className="w-full sm:w-auto h-12 px-5 text-xs sm:text-sm font-black uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 rounded-2xl transition-all active:scale-[0.98] text-white flex items-center justify-center cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin shrink-0" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <BellRing className="h-4 w-4 mr-2 shrink-0" />
                      Aktifkan Notifikasi di HP Ini
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={unsubscribe}
                  disabled={isLoading || isDemo}
                  className="w-full sm:w-auto h-12 px-5 text-xs sm:text-sm font-bold border-rose-500/30 text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-all flex items-center justify-center cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin shrink-0" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <BellOff className="h-4 w-4 mr-2 shrink-0" />
                      Nonaktifkan Notifikasi
                    </>
                  )}
                </Button>
              )}

              {/* KHUSUS ADMIN: Tombol Tes Kirim ke SELURUH SUPLIER */}
              {isAdmin && (
                <>
                  <Button
                    onClick={handleSendToAllSuppliers}
                    disabled={sendingBroadcast || isDemo || (stats?.supplierDevices === 0)}
                    className="w-full sm:w-auto h-12 px-4 sm:px-5 text-xs sm:text-sm font-black uppercase tracking-wider bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/20 rounded-2xl transition-all active:scale-[0.98] text-white flex items-center justify-center cursor-pointer"
                  >
                    {sendingBroadcast ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin shrink-0" />
                        Mengirim ke Suplier...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2 text-white shrink-0" />
                        <span className="sm:hidden">
                          Tes ke Semua Suplier ({stats?.supplierDevices ?? 0})
                        </span>
                        <span className="hidden sm:inline">
                          Kirim Tes Notifikasi ke Seluruh Suplier ({stats?.supplierDevices ?? 0})
                        </span>
                      </>
                    )}
                  </Button>

                  {isSubscribed && (
                    <Button
                      variant="secondary"
                      onClick={handleSendToSelf}
                      disabled={sendingSelf}
                      className="w-full sm:w-auto h-12 px-4 text-xs font-bold bg-card hover:bg-muted text-foreground border border-border rounded-2xl transition-all flex items-center justify-center cursor-pointer"
                    >
                      {sendingSelf ? (
                        <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin shrink-0" />
                      ) : (
                        <Smartphone className="h-3.5 w-3.5 mr-1.5 text-muted-foreground shrink-0" />
                      )}
                      Tes Perangkat Admin Ini Saja
                    </Button>
                  )}
                </>
              )}
            </div>

            {/* Explanatory tips */}
            <div className="rounded-2xl bg-blue-500/10 border border-blue-500/20 p-4 text-xs text-blue-300 space-y-2">
              <div className="flex items-center gap-2 font-bold text-blue-200">
                <Info className="h-4 w-4 text-blue-400 shrink-0" />
                {isAdmin ? "Informasi Pengiriman Notifikasi ke Suplier:" : "Panduan Penggunaan di HP Suplier / Mitra:"}
              </div>
              <ul className="list-disc list-inside space-y-1.5 pl-1 text-blue-300/80">
                {isAdmin ? (
                  <>
                    <li>
                      Saat suplier masuk ke akun mereka di HP dan menekan <strong>&quot;Aktifkan Notifikasi di HP Ini&quot;</strong>, perangkat HP suplier otomatis terdaftar di sistem.
                    </li>
                    <li>
                      Gunakan tombol <strong>&quot;Kirim Tes Notifikasi ke Seluruh Suplier&quot;</strong> di atas untuk menguji apakah notifikasi langsung bergetar dan membunyikan nada dering di handphone suplier yang aktif.
                    </li>
                    <li>
                      Setiap kali Anda menginput transaksi baru di menu <em>Transaksi</em>, mencatat <em>Tabungan</em>, memperbarui <em>Potongan</em>, atau mencetak <em>Barcode</em>, sistem akan <strong>otomatis</strong> mengirimkan notifikasi + nada dering ke handphone suplier bersangkutan.
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <strong>Android:</strong> Buka situs ini melalui Google Chrome di HP Anda, masuk ke akun suplier, lalu klik tombol <em>&quot;Aktifkan Notifikasi di HP Ini&quot;</em> dan pilih <strong>Izinkan (Allow)</strong> saat pop-up izin muncul. Pastikan volume media/notifikasi HP aktif.
                    </li>
                    <li>
                      <strong>iPhone / iPad (iOS 16.4+):</strong> Buka di Safari &gt; ketuk ikon <em>Share</em> &gt; pilih <em>&quot;Add to Home Screen&quot;</em>. Buka aplikasi dari layar utama lalu aktifkan notifikasi di menu Pengaturan.
                    </li>
                    <li>
                      Setelah status menunjukkan <strong>&quot;Notifikasi Aktif&quot;</strong>, handphone Anda otomatis berbunyi dan bergetar setiap ada transaksi penjualan, tabungan, potongan biaya, atau cetak barcode produk.
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
