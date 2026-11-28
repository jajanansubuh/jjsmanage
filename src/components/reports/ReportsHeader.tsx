import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReportsHeaderProps {
  onExport: () => void;
}

export function ReportsHeader({ onExport }: ReportsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="space-y-1">
        <h2 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">
          Arsip JjsManage
        </h2>
        <p className="text-muted-foreground font-medium text-sm md:text-base">Riwayat lengkap transaksi harian, setoran tunai, dan akumulasi tabungan supplier.</p>
      </div>
      <div className="shrink-0">
        <Button onClick={onExport} className="h-12 w-full sm:w-auto px-6 rounded-2xl bg-card hover:bg-muted text-foreground font-bold border border-border shadow-sm transition-all active:scale-95">
          <Download className="w-5 h-5 mr-2 text-blue-500 dark:text-blue-400" /> Export Excel
        </Button>
      </div>
    </div>
  );
}
