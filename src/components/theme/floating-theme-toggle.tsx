"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function FloatingThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const isDark = resolvedTheme === "dark";

  const handleToggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <div 
      className="fixed bottom-6 right-6 z-50 print:hidden select-none"
      style={{ bottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Floating Action Button */}
      <div className="relative flex items-center">
        {/* Tooltip Label (Desktop Hover) */}
        <div
          className={cn(
            "hidden sm:flex items-center gap-1.5 px-3 py-1.5 mr-3 rounded-xl text-xs font-bold tracking-tight transition-all duration-300 pointer-events-none whitespace-nowrap shadow-lg",
            isDark
              ? "bg-zinc-900/95 text-zinc-200 border border-zinc-800 shadow-black/50"
              : "bg-white/95 text-slate-800 border border-slate-200 shadow-slate-300/40",
            isHovered
              ? "opacity-100 translate-x-0"
              : "opacity-0 translate-x-2 pointer-events-none"
          )}
        >
          <Sparkles className={cn("w-3.5 h-3.5", isDark ? "text-amber-400" : "text-amber-500")} />
          <span>{isDark ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}</span>
        </div>

        {/* The Toggle Button */}
        <button
          type="button"
          onClick={handleToggle}
          aria-label={isDark ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
          title={isDark ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
          className={cn(
            "group relative flex items-center justify-center w-12 h-12 sm:w-13 sm:h-13 rounded-2xl backdrop-blur-xl transition-all duration-300 ease-out active:scale-90 hover:scale-105 cursor-pointer ring-1",
            isDark
              ? "bg-zinc-900/90 hover:bg-zinc-800 text-amber-400 border border-zinc-700/60 ring-white/10 shadow-2xl shadow-black/60 hover:shadow-amber-500/10"
              : "bg-white/95 hover:bg-slate-50 text-amber-500 hover:text-amber-600 border border-slate-200 ring-slate-900/5 shadow-md shadow-slate-300/30"
          )}
        >
          {/* Animated Icons Container */}
          <div className="relative w-6 h-6 flex items-center justify-center">
            {/* Sun Icon (shown in dark mode to switch to light, or for light active) */}
            <Sun
              className={cn(
                "w-6 h-6 absolute transition-all duration-500 ease-out transform",
                isDark
                  ? "rotate-0 scale-100 opacity-100 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                  : "-rotate-90 scale-0 opacity-0 text-amber-500"
              )}
            />
            
            {/* Moon Icon (shown in light mode to switch to dark, or for dark active) */}
            <Moon
              className={cn(
                "w-6 h-6 absolute transition-all duration-500 ease-out transform",
                isDark
                  ? "rotate-90 scale-0 opacity-0 text-slate-400"
                  : "rotate-0 scale-100 opacity-100 text-slate-800 drop-shadow-[0_0_8px_rgba(15,23,42,0.2)]"
              )}
            />
          </div>

          {/* Subtle Ambient Pulse on Hover */}
          <span 
            className={cn(
              "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none -z-10 blur-md",
              isDark ? "bg-amber-400/20" : "bg-amber-500/20"
            )} 
          />
        </button>
      </div>
    </div>
  );
}
