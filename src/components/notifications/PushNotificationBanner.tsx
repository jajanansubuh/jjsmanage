"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/components/providers/session-provider";
import { usePushNotification } from "@/hooks/use-push-notification";
import { Bell, X, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PushNotificationBanner() {
  const { user } = useSession();
  const { isSupported, isSubscribed, permission, isLoading, subscribe } = usePushNotification();
  const [dismissed, setDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const isDismissed = sessionStorage.getItem("dismiss-push-banner");
      if (isDismissed) {
        setDismissed(true);
      }
    } catch (e) {}
  }, []);

  if (!mounted) {
    return null;
  }

  // Only show for suppliers who haven't subscribed yet and if browser supports it
  if (!isSupported || isSubscribed || dismissed || permission === "denied") {
    return null;
  }

  // If user is not a supplier or is in demo mode, don't show the supplier prompt banner
  if (user?.role !== "SUPPLIER" || user?.isDemo) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("dismiss-push-banner", "true");
  };

  return (
    <div className="relative mb-6 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 dark:border-blue-900/50 dark:from-blue-950/40 dark:to-indigo-950/40 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 mt-0.5 sm:mt-0">
            <Bell className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-semibold text-sm text-blue-950 dark:text-blue-100">
              Aktifkan Notifikasi HP
            </h4>
            <p className="text-xs text-blue-800/80 dark:text-blue-300/80 mt-0.5">
              Dapatkan pemberitahuan langsung di layar handphone ketika transaksi baru diinput, tabungan/potongan dicatat, atau barcode Anda selesai dicetak.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:self-center ml-auto sm:ml-0">
          <Button
            size="sm"
            onClick={subscribe}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 px-3 rounded-lg shadow-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Mengaktifkan...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                Aktifkan Sekarang
              </>
            )}
          </Button>
          <button
            onClick={handleDismiss}
            className="p-1 rounded-md text-blue-400 hover:text-blue-600 dark:hover:text-blue-200 transition-colors"
            title="Tutup banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

