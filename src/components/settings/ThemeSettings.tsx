"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sun, Moon, Laptop, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Card className="border-border bg-card shadow-sm rounded-3xl overflow-hidden">
        <CardHeader className="border-b border-border bg-muted/30">
          <CardTitle className="flex items-center text-xl font-bold text-foreground">
            <Sun className="w-6 h-6 mr-3 text-emerald-500" /> Tampilan & Tema
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Sesuaikan mode tampilan layar aplikasi (Gelap atau Terang).
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="h-24 flex items-center justify-center text-muted-foreground text-sm">
            Memuat preferensi tema...
          </div>
        </CardContent>
      </Card>
    );
  }

  const themes = [
    {
      id: "dark",
      label: "Mode Gelap",
      description: "Tampilan gelap modern yang nyaman di mata pada malam hari.",
      icon: Moon,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
    },
    {
      id: "light",
      label: "Mode Terang",
      description: "Tampilan cerah, bersih dan tajam untuk penggunaan siang hari.",
      icon: Sun,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20"
    },
    {
      id: "system",
      label: "Ikuti Sistem",
      description: "Menyesuaikan otomatis dengan tema perangkat atau browser Anda.",
      icon: Laptop,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
    }
  ];

  const handleSelectTheme = (newTheme: string) => {
    setTheme(newTheme);
    const label = newTheme === "dark" ? "Mode Gelap" : newTheme === "light" ? "Mode Terang" : "Otomatis (Sistem)";
    toast.success(`Tema diubah ke ${label}`);
  };

  return (
    <Card className="border-border bg-card shadow-sm rounded-3xl overflow-hidden">
      <CardHeader className="border-b border-border bg-muted/30 p-6">
        <CardTitle className="flex items-center text-xl font-bold text-foreground">
          <Sun className="w-6 h-6 mr-3 text-emerald-500" /> Tampilan & Tema
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Pilih tema gelap, terang, atau ikuti pengaturan perangkat Anda. Anda juga dapat menggunakan toggle mengambang di pojok kanan bawah.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {themes.map((t) => {
            const isSelected = theme === t.id;
            const Icon = t.icon;

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTheme(t.id)}
                className={cn(
                  "relative p-5 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer active:scale-95 group",
                  isSelected
                    ? "bg-primary/10 border-primary shadow-lg shadow-primary/10 ring-2 ring-primary/30"
                    : "bg-muted/40 hover:bg-muted border-border hover:border-muted-foreground/30"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={cn("p-2.5 rounded-xl border transition-transform group-hover:scale-110", t.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-sm text-foreground flex items-center gap-1.5">
                    {t.label}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                    {t.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
