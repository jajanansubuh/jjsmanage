"use client";

import { useActionState, useState, useTransition } from "react";
import { demoLoginAction, DemoMode, loginAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, User, Loader2, Eye, EyeOff, Shield, Store } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { CreatorCredit } from "@/components/creator-credit";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);
  const [demoPendingMode, setDemoPendingMode] = useState<DemoMode | null>(null);
  const [isDemoPending, startDemoTransition] = useTransition();

  const handleDemoLogin = (mode: DemoMode) => {
    setDemoPendingMode(mode);
    startDemoTransition(async () => {
      const res = await demoLoginAction(mode);
      if (res?.error) {
        toast.error(res.error);
        setDemoPendingMode(null);
      }
    });
  };

  const handleForgotPassword = () => {
    toast.info("Silakan hubungi Administrator untuk mengatur ulang password Anda.");
  };

  const handleRegister = () => {
    toast.info("Pembuatan akun suplier atau kasir dikelola langsung oleh Administrator.");
  };

  return (
    <div className="h-[100vh] w-screen flex bg-slate-50 dark:bg-[#0c0e12] text-foreground dark:text-white font-sans overflow-hidden relative select-none transition-colors duration-300">
      {/* Subtle Premium Ambient Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-[120px] animate-pulse duration-[10s]" />
        <div className="absolute bottom-[10%] left-[20%] w-[40%] h-[40%] bg-teal-500/10 dark:bg-teal-500/5 rounded-full blur-[110px] animate-pulse duration-[12s] delay-1000" />
      </div>

      {/* Main Split-Screen Container */}
      <div className="flex w-full h-full relative z-10">

        {/* Left Side: Login Form */}
        <div className="w-full lg:w-[45%] flex flex-col px-6 sm:px-12 md:px-20 lg:px-16 xl:px-24 py-6 overflow-y-auto">

          <div className="max-w-md w-full mx-auto my-auto space-y-5">
            {/* Branding Logo */}
            <div className="flex flex-col items-start gap-3">
              <div className="relative w-16 h-16 overflow-hidden">
                <Image
                  src="/logojjsmanage.png"
                  alt="JJS Manage Logo"
                  fill
                  sizes="80px"
                  className="object-contain"
                  priority
                  unoptimized
                />
              </div>
              <div className="space-y-1">
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
                  Jjs<span className="text-emerald-600 dark:text-emerald-400">Manage</span>
                </h1>
                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-emerald-600/80 dark:text-emerald-500/70">
                  Sistem Konsinyasi Digital
                </p>
              </div>
            </div>

            {/* Header Titles */}
            <div className="space-y-1.5">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Welcome Back
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                Masuk untuk mengelola produk dan konsinyasi Anda
              </p>
            </div>

            {/* Mobile Hero Card (shown only on mobile/tablet) */}
            <div className="block lg:hidden relative w-full h-44 sm:h-52 rounded-[20px] rounded-tr-[60px] rounded-bl-[60px] overflow-hidden border border-slate-200/80 dark:border-white/5 bg-slate-900/50 shadow-md">
              <Image
                src="/login_hero.png"
                alt="Consignment Snacks Illustration"
                fill
                sizes="(max-width: 1024px) 100vw, 1px"
                className="object-cover pointer-events-none select-none"
                priority
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/60 pointer-events-none" />
              <div className="absolute top-6 right-6 left-6 text-right z-10 select-none">
                <p className="text-slate-200 font-normal text-sm sm:text-lg leading-relaxed tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
                  Kelola titipan barang &amp; bagi hasil konsinyasi{" "}
                  <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 drop-shadow-[0_1px_8px_rgba(52,211,153,0.3)]">
                    jajanan subuh
                  </span>{" "}
                  secara <span className="font-bold text-white">otomatis</span> &amp; <span className="font-bold text-white">transparan</span>.
                </p>
              </div>
            </div>

            {/* Credentials Login Form */}
            <form action={formAction} className="space-y-4">
              <div className="space-y-2.5">
                <Label htmlFor="username" className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 ml-1">
                  Username
                </Label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 group-focus-within:text-emerald-600 dark:group-focus-within:text-emerald-400 transition-colors" />
                  <Input
                    id="username"
                    name="username"
                    placeholder="Username Anda"
                    className="pl-11 h-12 bg-white dark:bg-white/[0.03] border-slate-200 dark:border-white/10 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 rounded-xl transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 text-slate-900 dark:text-white font-bold shadow-xs dark:shadow-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between ml-1">
                  <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Password
                  </Label>
                </div>
                <div className="relative group">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 group-focus-within:text-emerald-600 dark:group-focus-within:text-emerald-400 transition-colors" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pl-11 pr-12 h-12 bg-white dark:bg-white/[0.03] border-slate-200 dark:border-white/10 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 rounded-xl transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 text-slate-900 dark:text-white shadow-xs dark:shadow-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between px-1 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-300 cursor-pointer select-none">
                  <input
                    id="remember-me"
                    name="remember"
                    type="checkbox"
                    className="h-4 w-4 rounded-md border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 text-emerald-600 dark:text-emerald-500 focus:ring-emerald-500/30 focus:ring-offset-0 focus:ring-2 transition-all cursor-pointer accent-emerald-600 dark:accent-emerald-500"
                  />
                  <span>Ingat saya</span>
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Lupa Password?
                </button>
              </div>

              {/* Error Alert */}
              {state?.error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium animate-in fade-in slide-in-from-top-1 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                  {state.error}
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 dark:bg-gradient-to-r dark:from-emerald-500 dark:to-emerald-600 dark:hover:from-emerald-400 dark:hover:to-emerald-500 text-white font-bold rounded-xl transition-all duration-300 shadow-md shadow-emerald-600/20 hover:shadow-emerald-600/30 hover:scale-[1.01] active:scale-[0.99] border-none cursor-pointer"
                disabled={isPending || isDemoPending}
              >
                {isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses...</span>
                  </div>
                ) : (
                  <span>Masuk Sekarang</span>
                )}
              </Button>
            </form>

            {/* Demo Account Access Section */}
            <div className="pt-1 space-y-2.5">
              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 dark:border-white/10 w-full" />
                <span className="bg-slate-50 dark:bg-[#0c0e12] px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 whitespace-nowrap">
                  Atau Coba Demo
                </span>
                <div className="border-t border-slate-200 dark:border-white/10 w-full" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending || isDemoPending}
                  onClick={() => handleDemoLogin("ADMIN")}
                  className="h-11 rounded-xl border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:bg-emerald-500/10 hover:border-emerald-500/40 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isDemoPending && demoPendingMode === "ADMIN" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                  ) : (
                    <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  <span>Demo Admin</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending || isDemoPending}
                  onClick={() => handleDemoLogin("SUPPLIER")}
                  className="h-11 rounded-xl border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:bg-purple-500/10 hover:border-purple-500/40 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isDemoPending && demoPendingMode === "SUPPLIER" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
                  ) : (
                    <Store className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" />
                  )}
                  <span>Demo Supplier</span>
                </Button>
              </div>

              <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                Mode lihat saja menggunakan data contoh.
              </p>
            </div>

            {/* Register Footer Link */}
            <div className="text-center pt-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-500">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={handleRegister}
                  className="font-bold text-slate-700 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Hubungi Admin
                </button>
              </p>
            </div>

            {/* Creator Attribution */}
            <div className="text-center pt-2 border-t border-slate-200/70 dark:border-white/5">
              <CreatorCredit className="text-[11px] text-slate-500 dark:text-slate-400" />
            </div>
          </div>
        </div>

        {/* Right Side: Hero Image Card */}
        <div className="hidden lg:flex w-[55%] p-6 items-center justify-center h-full">
          <div className="relative w-full h-full rounded-[40px] rounded-tr-[120px] rounded-bl-[120px] overflow-hidden group shadow-xl dark:shadow-2xl border border-slate-200/80 dark:border-white/5 bg-slate-900/50">
            {/* Background Image */}
            <Image
              src="/login_hero.png"
              alt="Consignment Snacks Illustration"
              fill
              sizes="(max-width: 1024px) 1px, 100vw"
              className="object-cover group-hover:scale-102 transition-transform duration-[4000ms] ease-out select-none pointer-events-none"
              priority
              unoptimized
            />
            {/* Vignette Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/60 pointer-events-none" />

            {/* Overlay Tagline Text */}
            <div className="absolute top-12 right-12 left-12 text-right max-w-md lg:max-w-lg ml-auto z-10 select-none">
              <p className="text-slate-200 font-normal text-2xl lg:text-3xl leading-relaxed tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)]">
                Kelola titipan barang &amp; bagi hasil konsinyasi{" "}
                <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 drop-shadow-[0_2px_10px_rgba(52,211,153,0.3)]">
                  jajanan subuh
                </span>{" "}
                secara <span className="font-extrabold text-white">otomatis</span> &amp; <span className="font-extrabold text-white">transparan</span>.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
