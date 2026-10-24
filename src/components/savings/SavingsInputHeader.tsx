import { useState, useEffect } from "react";
import { Search, Calendar as CalendarIcon, ArrowLeft, Pencil, Sparkles, Settings, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { format } from "date-fns";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { toast } from "sonner";

interface SavingsInputHeaderProps {
  savingsNoteNumber: string;
  savingsDate: string;
  setSavingsDate: (val: string) => void;
  startDate: string;
  endDate: string;
  setStartDate: (val: string) => void;
  setEndDate: (val: string) => void;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  isEditMode?: boolean;
  onFillAll?: (amount: number) => void;
  onClearAll?: () => void;
  disabled?: boolean;
}

export function SavingsInputHeader({
  savingsNoteNumber,
  savingsDate,
  setSavingsDate,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  searchTerm,
  setSearchTerm,
  isEditMode = false,
  onFillAll,
  onClearAll,
  disabled = false,
}: SavingsInputHeaderProps) {
  const [defaultAmount, setDefaultAmount] = useState<number>(10000);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [tempAmountInput, setTempAmountInput] = useState<string>("10.000");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("jjs-default-savings-amount");
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed > 0) {
          setDefaultAmount(parsed);
          setTempAmountInput(new Intl.NumberFormat("id-ID").format(parsed));
        }
      }
    }
  }, []);

  const handleSaveDefaultAmount = (applyNow: boolean = false) => {
    const numericVal = parseInt(tempAmountInput.replace(/\D/g, ""), 10) || 0;
    if (numericVal <= 0) {
      toast.error("Nominal tabungan harus lebih dari Rp 0");
      return;
    }
    setDefaultAmount(numericVal);
    localStorage.setItem("jjs-default-savings-amount", numericVal.toString());
    toast.success(`Nominal default tabungan diatur ke Rp ${new Intl.NumberFormat("id-ID").format(numericVal)}`);
    setIsConfigModalOpen(false);

    if (applyNow && onFillAll) {
      onFillAll(numericVal);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Section */}
      <div className="space-y-2">
        <Link 
          href={isEditMode ? "/reports" : "/transactions"} 
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          {isEditMode ? "Kembali ke Arsip Laporan" : "Kembali ke Input Transaksi"}
        </Link>
        <div className="flex items-center gap-3">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">
            {isEditMode ? "Edit Tabungan" : "Input Tabungan"}
          </h2>
          {isEditMode && (
            <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-xl flex items-center gap-1.5">
              <Pencil className="w-3.5 h-3.5" /> Mode Edit
            </span>
          )}
        </div>
        <p className="text-muted-foreground font-medium text-sm md:text-base flex flex-wrap items-center gap-2">
          <span>
            {isEditMode
              ? `Mengubah rincian potongan tabungan mitra untuk nomor nota ${savingsNoteNumber}.`
              : "Penginputan tabungan mitra non-tunai (transfer bank) secara kolektif per suplier untuk rentang waktu terpilih."}
          </span>
          {!isEditMode && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold">
              Pembayaran Cash Dikecualikan
            </span>
          )}
        </p>
      </div>

      {/* Control Panel Card */}
      <Card className="border border-border/80 bg-card/60 backdrop-blur-xl shadow-lg rounded-2xl overflow-hidden">
        <CardContent className="p-5 md:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-5 items-end">
            {/* 1. No. Nota Tabungan */}
            <div className="lg:col-span-2 flex flex-col gap-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                No. Nota Tabungan
              </Label>
              <div 
                className="flex items-center px-4 h-12 bg-muted/40 rounded-xl border border-border/80 select-none cursor-default shadow-inner"
                title="Nomor nota tabungan"
              >
                <span className="font-mono text-xs md:text-sm font-black text-blue-400 tracking-wider truncate">
                  {savingsNoteNumber}
                </span>
              </div>
            </div>

            {/* 2. Tgl. Nota Tabungan */}
            <div className="lg:col-span-2 flex flex-col gap-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Tgl. Nota Tabungan
              </Label>
              <Popover>
                <PopoverTrigger className="flex items-center justify-between px-4 h-12 bg-muted/40 hover:bg-muted/70 rounded-xl border border-border/80 text-sm font-bold text-foreground transition-all cursor-pointer select-none">
                  <span>{savingsDate ? format(new Date(savingsDate), "dd/MM/yyyy") : "-"}</span>
                  <CalendarIcon className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-popover border-border shadow-2xl rounded-2xl" align="start">
                  <Calendar 
                    mode="single" 
                    selected={savingsDate ? new Date(savingsDate) : new Date()} 
                    onSelect={(d) => {
                      if (d) {
                        const formatted = format(d, "yyyy-MM-dd");
                        setSavingsDate(formatted);
                      }
                    }} 
                    initialFocus 
                    className="text-foreground" 
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* 3. Periode Transaksi */}
            <div className="lg:col-span-3 flex flex-col gap-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Periode Transaksi
              </Label>
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                onChange={(s, e) => {
                  setStartDate(s);
                  setEndDate(e);
                }}
                className="w-full"
              />
            </div>

            {/* 4. Cari Suplier */}
            <div className="lg:col-span-2 flex flex-col gap-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Cari Mitra / Suplier
              </Label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Ketik nama suplier..."
                  className="pl-10 pr-4 h-12 bg-muted/40 border-border/80 rounded-xl focus:ring-primary/20 focus:border-primary/50 transition-all font-medium text-foreground text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* 5. Aksi Tabungan (Isi Semua & Clear All) */}
            <div className="lg:col-span-3 flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  Aksi Tabungan
                </Label>
                <button
                  type="button"
                  onClick={() => {
                    setTempAmountInput(new Intl.NumberFormat("id-ID").format(defaultAmount));
                    setIsConfigModalOpen(true);
                  }}
                  className="text-[10px] font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer transition-colors"
                  title="Atur nominal default"
                >
                  <Settings className="w-3 h-3" />
                  <span>Atur ({new Intl.NumberFormat("id-ID", { notation: "compact" }).format(defaultAmount)})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {/* Tombol Isi Semua */}
                <Button
                  type="button"
                  onClick={() => onFillAll && onFillAll(defaultAmount)}
                  disabled={disabled}
                  className="flex-1 h-12 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] border border-blue-400/20 group cursor-pointer min-w-0"
                  title={`Isi semua mitra dengan nominal Rp ${new Intl.NumberFormat("id-ID").format(defaultAmount)}`}
                >
                  <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform shrink-0" />
                  <div className="flex flex-col items-start leading-tight min-w-0">
                    <span className="text-xs font-black tracking-tight truncate">Isi Semua</span>
                    <span className="text-[10px] font-bold text-blue-200 truncate">
                      Rp {new Intl.NumberFormat("id-ID").format(defaultAmount)}
                    </span>
                  </div>
                </Button>

                {/* Tombol Clear All */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsClearConfirmOpen(true)}
                  disabled={disabled}
                  className="h-12 px-3.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 hover:border-rose-500/40 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer shrink-0 group font-bold shadow-sm"
                  title="Kosongkan semua nominal tabungan kembali ke Rp 0"
                >
                  <RotateCcw className="w-4 h-4 group-hover:-rotate-90 transition-transform shrink-0 text-rose-400" />
                  <span className="text-xs font-black tracking-tight">Clear All</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal Konfirmasi Clear All */}
      <Dialog open={isClearConfirmOpen} onOpenChange={setIsClearConfirmOpen}>
        <DialogContent className="!max-w-sm !rounded-3xl !bg-card !border !border-border !p-6 overflow-hidden" showCloseButton={false}>
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <RotateCcw className="w-7 h-7" />
            </div>
            <div>
              <DialogTitle className="text-lg font-black text-foreground">
                Kosongkan Semua Tabungan?
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground font-medium mt-1.5 leading-relaxed">
                Seluruh nilai nominal tabungan mitra yang sedang diinput akan di-reset kembali menjadi <span className="text-rose-400 font-bold">Rp 0</span>.
              </DialogDescription>
            </div>
            <div className="flex gap-2.5 w-full pt-2">
              <Button
                variant="ghost"
                onClick={() => setIsClearConfirmOpen(false)}
                className="flex-1 h-11 rounded-xl text-xs font-bold text-muted-foreground cursor-pointer"
              >
                Batal
              </Button>
              <Button
                onClick={() => {
                  setIsClearConfirmOpen(false);
                  if (onClearAll) onClearAll();
                }}
                className="flex-1 h-11 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 cursor-pointer"
              >
                Ya, Kosongkan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Pengaturan Cepat Nominal */}
      <Dialog open={isConfigModalOpen} onOpenChange={setIsConfigModalOpen}>
        <DialogContent className="!max-w-md !rounded-3xl !bg-card !border !border-border !p-0 overflow-hidden" showCloseButton={false}>
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-black text-foreground">
                  Atur Nominal Tabungan
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground font-medium">
                  Nominal default saat menekan tombol &quot;Isi Semua&quot;.
                </DialogDescription>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                Nominal Pengisian (Rp)
              </Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground">
                  Rp
                </span>
                <Input
                  value={tempAmountInput}
                  onChange={(e) => {
                    const num = parseInt(e.target.value.replace(/\D/g, ""), 10) || 0;
                    setTempAmountInput(num === 0 ? "" : new Intl.NumberFormat("id-ID").format(num));
                  }}
                  placeholder="0"
                  className="pl-12 h-12 bg-muted/40 border-border text-foreground font-black text-base rounded-xl"
                  autoFocus
                />
              </div>

              {/* Quick presets chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {[5000, 10000, 15000, 20000, 50000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTempAmountInput(new Intl.NumberFormat("id-ID").format(val))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      parseInt(tempAmountInput.replace(/\D/g, ""), 10) === val
                        ? "bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-500/30"
                        : "bg-muted/40 hover:bg-muted/70 text-muted-foreground border-border/80"
                    }`}
                  >
                    Rp {new Intl.NumberFormat("id-ID").format(val)}
                  </button>
                ))}
              </div>
            </div>

            {onClearAll && (
              <div className="pt-2 border-t border-border/50">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setIsConfigModalOpen(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-rose-500/20"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Kosongkan Semua Nilai Tabungan (Rp 0)
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-2 p-4 bg-muted/20 border-t border-border">
            <Button
              variant="ghost"
              onClick={() => setIsConfigModalOpen(false)}
              className="flex-1 h-11 rounded-xl text-xs font-bold text-muted-foreground"
            >
              Batal
            </Button>
            <Button
              onClick={() => handleSaveDefaultAmount(false)}
              variant="outline"
              className="h-11 rounded-xl text-xs font-bold border-border"
            >
              Simpan Default
            </Button>
            <Button
              onClick={() => handleSaveDefaultAmount(true)}
              className="flex-1 h-11 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20"
            >
              Terapkan Sekarang
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
