import { useState, useEffect } from "react";
import { Clock, History, CheckCircle2, Minus, Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PrintQueueItem } from "@/types/cetak";

interface CetakQueueListProps {
  queueItems: PrintQueueItem[];
  isQueueLoading: boolean;
  markingId?: string | null;
  isMarkingAll?: boolean;
  onRefresh: () => void;
  onClear: () => void;
  onAddFromQueue: (item: PrintQueueItem) => void;
  onMarkAsDone: (id: string) => void;
  onMarkAllDone: () => void;
  onUpdateQty?: (id: string, qty: number) => void;
  onDeleteQueueItem?: (id: string) => void;
}

const getSupplierBadgeStyles = (name?: string) => {
  if (!name) return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  const sName = name.toUpperCase();
  let hash = 0;
  for (let i = 0; i < sName.length; i++) {
    hash = sName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    "bg-purple-500/10 text-purple-400 border-purple-500/20",
    "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    "bg-amber-500/10 text-amber-400 border-amber-500/20",
    "bg-rose-500/10 text-rose-400 border-rose-500/20",
    "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    "bg-orange-500/10 text-orange-400 border-orange-500/20"
  ];
  return colors[Math.abs(hash) % colors.length];
};

function QueueQtyInput({
  value,
  onChange
}: {
  value: number;
  onChange: (qty: number) => void;
}) {
  const [inputValue, setInputValue] = useState<string>(value.toString());

  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value > 1) {
      onChange(value - 1);
    }
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(value + 1);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    const parsed = parseInt(val);
    if (!isNaN(parsed) && parsed > 0) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    const parsed = parseInt(inputValue);
    if (isNaN(parsed) || parsed < 1) {
      setInputValue("1");
      onChange(1);
    } else {
      setInputValue(parsed.toString());
      onChange(parsed);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <div 
      className="flex items-center bg-muted/50 border border-border rounded-xl overflow-hidden shadow-xs w-28 h-8"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={value <= 1}
        className="w-8 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 transition-colors cursor-pointer"
      >
        <Minus className="w-3 h-3" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        className="w-12 h-full bg-transparent text-center font-black text-foreground text-xs focus:outline-none border-x border-border"
      />
      <button
        type="button"
        onClick={handleIncrement}
        className="w-8 h-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );
}

export function CetakQueueList({
  queueItems,
  isQueueLoading,
  markingId,
  isMarkingAll,
  onRefresh,
  onClear,
  onAddFromQueue,
  onMarkAsDone,
  onMarkAllDone,
  onUpdateQty,
  onDeleteQueueItem
}: CetakQueueListProps) {
  return (
    <div className="space-y-6 no-print">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20 shadow-lg shadow-purple-950/20">
            <Clock className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h3 className="text-xl font-black text-foreground tracking-tight">Antrean Dari Suplier</h3>
            <p className="text-slate-400 text-xs font-medium">
              {onUpdateQty ? "Kelola antrean dan ekspor ke Excel." : "Klik untuk menambahkan ke daftar cetak."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onRefresh} 
            disabled={isQueueLoading} 
            className="bg-card border border-border hover:border-purple-500/30 text-muted-foreground hover:text-foreground h-9 px-4 rounded-xl transition-all duration-200"
          >
            <History className={`w-4 h-4 mr-2 ${isQueueLoading ? "animate-spin text-purple-400" : ""}`} /> 
            <span>Refresh</span>
          </Button>
          {queueItems.length > 0 && onUpdateQty && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onMarkAllDone}
              disabled={isMarkingAll}
              className="bg-card border border-border hover:border-emerald-500/30 text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 h-9 px-4 rounded-xl transition-all duration-200 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" />
              <span>{isMarkingAll ? "Menyimpan..." : "Selesaikan Semua"}</span>
            </Button>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onClear} 
            className="bg-card border border-border hover:border-red-500/30 text-muted-foreground hover:text-red-500 h-9 px-4 rounded-xl transition-all duration-200"
          >
            <span>Bersihkan</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {queueItems.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-card/20 rounded-2xl border border-dashed border-border text-muted-foreground text-sm italic">
            Antrean kosong
          </div>
        ) : (
          queueItems.map((item) => (
            <Card 
              key={item.id} 
              className={`bg-card border border-border hover:border-purple-500/30 hover:shadow-md transition-all duration-300 group ${onUpdateQty ? "" : "cursor-pointer"}`}
              onClick={onUpdateQty ? undefined : () => onAddFromQueue(item)}
            >
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider border uppercase mb-1.5 ${getSupplierBadgeStyles(item.supplier?.name)}`}>
                    {item.supplier?.name || "TANPA SUPLIER"}
                  </span>
                  <p className="font-bold text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors break-words uppercase leading-tight">{item.name}</p>
                  <p className="text-[10px] font-mono text-muted-foreground mt-1 flex items-center gap-1.5">
                    <span className="bg-muted px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider text-muted-foreground border border-border">CODE</span>
                    <span>{item.code || "—"}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end justify-between gap-3 self-stretch flex-shrink-0">
                  {onUpdateQty ? (
                    <QueueQtyInput
                      value={item.qty}
                      onChange={(qty) => onUpdateQty(item.id, qty)}
                    />
                  ) : (
                    <div className="bg-muted px-2.5 py-1 rounded-xl border border-border font-black text-foreground text-xs shadow-xs">
                      x{item.qty}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={markingId === item.id || isMarkingAll}
                      onClick={(e) => { e.stopPropagation(); onMarkAsDone(item.id); }}
                      className="h-7 px-2.5 rounded-lg text-muted-foreground hover:text-emerald-500 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 text-[10px] font-black tracking-wider flex items-center gap-1.5 transition-all duration-200 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{markingId === item.id ? "..." : "SELESAI"}</span>
                    </Button>
                    {onDeleteQueueItem && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); onDeleteQueueItem(item.id); }}
                        className="h-7 w-7 p-0 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200 cursor-pointer animate-in fade-in duration-300"
                        title="Hapus Antrean"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
