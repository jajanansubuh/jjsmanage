"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Database,
  ReceiptText,
  FileText,
  Settings,
  Menu,
  X,
  LogOut,
  Wallet,
  History,
  Coins,
  AlertCircle,
  Package,
  Scissors,
  Printer,
  BookOpen
} from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { logoutAction } from "@/lib/actions/auth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Data Master", href: "/master", icon: Database },
  { name: "Transaksi", href: "/transactions", icon: ReceiptText },
  { name: "Setor", href: "/deposits", icon: Wallet },
  { name: "Tabungan", href: "/savings", icon: Coins },
  { name: "Produk", href: "/produk", icon: Package },
  { name: "Potongan", href: "/potongan", icon: Scissors },
  { name: "Arsip", href: "/reports", icon: FileText },
  { name: "Riwayat", href: "/payouts", icon: History },
  { name: "Cetak", href: "/cetak", icon: Printer },
  { name: "Panduan", href: "/panduan", icon: BookOpen },
  { name: "Pengaturan", href: "/settings", icon: Settings },
];

const getRoleLabel = (r?: string, isDemo?: boolean) => {
  const roleUpper = (r || "").toUpperCase();
  if (isDemo) {
    if (roleUpper === "SUPPLIER") return "Demo Supplier (Read-Only)";
    return "Demo Admin (Read-Only)";
  }
  if (roleUpper === "ADMIN") return "Administrator";
  if (roleUpper === "CASHIER") return "Kasir";
  if (roleUpper === "SUPPLIER") return "Supplier";
  if (roleUpper === "DEMOAKUN") return "Demo Akun";
  return r || "User";
};

export function Sidebar({
  role = "ADMIN",
  isDemo = false,
  name,
  username,
  permissions = []
}: {
  role?: string,
  isDemo?: boolean,
  name?: string,
  username?: string,
  permissions?: string[]
}) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const displayUsername = username || name || "User";

  // Ensure permissions is an array
  const userPermissions = Array.isArray(permissions) ? permissions : [];

  // Prevent scrolling when sidebar is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const userRole = (role || "").toUpperCase();

  // Filter navigation based on permissions or role
  const filteredNavigation = navigation.filter(item => {
    // Menu Panduan otomatis SELALU ada untuk role SUPPLIER dan ADMIN
    if (item.href === "/panduan" && (userRole === "SUPPLIER" || userRole === "ADMIN")) {
      return true;
    }

    // Khusus role SUPPLIER:
    if (userRole === "SUPPLIER") {
      const allowedPaths = ["/payouts", "/deposits", "/savings", "/potongan", "/produk", "/cetak", "/panduan", "/settings"];

      // Jika permissions kosong atau HANYA berisi ["/panduan"] (dari cookie sesi sebelumnya),
      // tampilkan seluruh menu default suplier
      const isOnlyPanduanOrEmpty =
        userPermissions.length === 0 ||
        (userPermissions.length === 1 && userPermissions[0] === "/panduan") ||
        userPermissions.every((p) => p === "/panduan");

      if (isOnlyPanduanOrEmpty) {
        return allowedPaths.includes(item.href);
      }

      // Jika ada hak akses kustom yang diberikan admin
      return userPermissions.includes(item.href);
    }

    // Role non-supplier: jika ada granular permissions
    if (userPermissions.length > 0) {
      return userPermissions.includes(item.href);
    }

    if (userRole === "CASHIER") {
      const forbiddenPaths = ["/master", "/payouts", "/settings"];
      return !forbiddenPaths.includes(item.href);
    }

    return item.href !== "/payouts";
  }).map(item => {
    // Ganti tulisan Setor menjadi Saldo untuk Supplier
    if (userRole === "SUPPLIER" && item.name === "Setor") {
      return { ...item, name: "Saldo" };
    }
    return item;
  });

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card/95 dark:bg-[#0d1017]/95 backdrop-blur-md border-b border-border z-30 flex items-center justify-between px-4">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="p-2.5 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground active:scale-95 transition-all cursor-pointer border border-border"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="flex items-center gap-2.5 pr-1">
          <span className="text-lg font-bold tracking-tight text-foreground">
            Jjs<span className="text-emerald-500 dark:text-emerald-400">Manage</span>
          </span>
          <div className="relative w-10 h-10 rounded-lg overflow-hidden ring-1 ring-border shrink-0 bg-muted p-0.5">
            <Image
              src="/logojjsmanage.png"
              alt="JJS Manage Logo"
              fill
              sizes="40px"
              className="object-contain"
              unoptimized
            />
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 sm:w-80 lg:w-64 bg-card dark:bg-[#0d1017] border-r border-border dark:border-white/[0.07] transition-transform duration-300 ease-out lg:translate-x-0 h-screen h-[100dvh] max-h-screen shadow-2xl shadow-black/10 dark:shadow-black/60 rounded-r-2xl lg:rounded-none",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="px-5 py-5 lg:py-6 flex items-center justify-between border-b border-border dark:border-white/[0.05]">
            <div className="flex items-center gap-3 group">
              <div className="relative w-11 h-11 lg:w-12 lg:h-12 rounded-xl overflow-hidden ring-1 ring-border dark:ring-white/10 shrink-0 bg-muted dark:bg-white/5 p-0.5 group-hover:scale-105 transition-transform duration-300">
                <Image
                  src="/logojjsmanage.png"
                  alt="JJS Manage Logo"
                  fill
                  sizes="(max-width: 1024px) 44px, 48px"
                  className="object-contain"
                  unoptimized
                />
              </div>
              <div>
                <h1 className="text-lg lg:text-xl font-black tracking-tight text-foreground leading-tight">
                  Jjs<span className="text-emerald-500 dark:text-emerald-400">Manage</span>
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600/80 dark:text-emerald-500/70 mt-0.5">Sukabumi</p>
              </div>
            </div>

            {/* Mobile Close Button inside Sidebar */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup Menu"
              className="lg:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted border border-border active:scale-95 transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto custom-scrollbar pb-4 min-h-0">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group",
                    isActive
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold shadow-md shadow-emerald-500/20 ring-1 ring-white/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted font-medium"
                  )}
                >
                  {/* Subtle active indicator accent (left side hover indicator) */}
                  {!isActive && (
                    <span className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-0 rounded-full bg-emerald-500/80 transition-all duration-200 group-hover:h-4.5" />
                  )}
                  <item.icon className={cn(
                    "h-[18px] w-[18px] shrink-0 transition-all duration-200",
                    isActive
                      ? "text-white drop-shadow-sm"
                      : "text-muted-foreground group-hover:text-emerald-500 dark:group-hover:text-emerald-400 group-hover:scale-105"
                  )} />
                  <span className="text-[13px] tracking-normal leading-none">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer Profile */}
          <div className="p-3 shrink-0 border-t border-border dark:border-white/[0.06] bg-muted/40 dark:bg-white/[0.02]">
            <div className="flex flex-col gap-2">
              <Link
                href="/settings"
                className="flex items-center gap-3 group p-2.5 rounded-xl hover:bg-muted transition-all duration-200"
              >
                <div className="relative">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center text-xs font-black text-emerald-600 dark:text-emerald-400 ring-1 ring-border dark:ring-white/5 group-hover:scale-105 transition-transform duration-200">
                    {displayUsername?.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-card dark:border-[#0d1017] rounded-full" />
                </div>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors duration-200">{displayUsername}</p>
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider truncate mt-0.5">{getRoleLabel(role, isDemo)}</p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setIsLogoutDialogOpen(true)}
                className="flex items-center justify-center w-full gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground rounded-xl hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300 hover:border-rose-500/20 border border-transparent transition-all duration-200 active:scale-[0.98] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>

              {/* Version and Copyright Info */}
              <div className="pt-1 text-center text-[10px] text-muted-foreground font-medium">
                <p>JjsManage v3.0.1.0 &middot; &copy; 2026</p>
                <p className="opacity-70">
                  Powered by{" "}
                  <a
                    href="https://nadhivadam.my.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-600 dark:text-emerald-400 transition-colors duration-200 font-semibold underline decoration-emerald-500/20 hover:decoration-emerald-400/60 underline-offset-2"
                  >
                    ndhvbase
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden cursor-pointer"
          onClick={() => setIsOpen(false)}
          onTouchEnd={() => setIsOpen(false)}
        />
      )}

      {/* Logout Confirmation Modal */}
      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="max-w-sm">
          <div className="p-6 space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-warning" />
              </div>
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">Keluar Akun</DialogTitle>
                <DialogDescription>
                  Apakah Anda yakin ingin keluar dari akun?
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>

          <div className="p-6 pt-0 flex flex-col gap-3">
            <Button
              onClick={() => logoutAction()}
              variant="destructive"
              className="w-full"
            >
              Keluar
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsLogoutDialogOpen(false)}
              className="w-full"
            >
              Batal
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
