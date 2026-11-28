"use client";

import { useTransition } from "react";
import { LogOut, Loader2, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAction, switchDemoModeAction } from "@/lib/actions/auth";
import { useSession } from "@/components/providers/session-provider";

export function DemoBanner() {
  const { user } = useSession();
  const [isPending, startTransition] = useTransition();

  if (!user?.isDemo) return null;

  const isAdminView = user.role?.toUpperCase() === "ADMIN";
  const nextMode = isAdminView ? "SUPPLIER" : "ADMIN";

  const handleSwitch = () => {
    startTransition(async () => {
      await switchDemoModeAction(nextMode);
    });
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <div className="mb-5 rounded-lg border border-border bg-card px-4 py-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 text-xs">
          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <span className="font-semibold text-foreground">
              Mode Demo &middot; {isAdminView ? "Admin" : "Supplier"}
            </span>
            <span className="text-muted-foreground">
              Data contoh (hanya lihat, tidak dapat diubah)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={handleSwitch}
            className="h-8 px-3 rounded-md border-border bg-background hover:bg-muted text-foreground text-xs font-medium gap-1.5 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ArrowLeftRight className="w-3.5 h-3.5 text-muted-foreground" />
            )}
            <span>{isAdminView ? "Ganti ke Supplier" : "Ganti ke Admin"}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={isPending}
            onClick={handleLogout}
            className="h-8 px-2.5 rounded-md text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 text-xs font-medium gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
