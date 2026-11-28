"use client";

import { useState, useEffect, useMemo } from "react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  History, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  CheckCircle2,
  RefreshCw
} from "lucide-react";

interface PrintHistoryItem {
  id: string;
  name: string;
  code: string | null;
  qty: number;
  status: "PENDING" | "DONE";
  createdAt: string;
}

export function SupplierPrintHistory() {
  const [history, setHistory] = useState<PrintHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/print-queue?status=PENDING");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Gagal memuat riwayat cetak:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredHistory = useMemo(() => {
    return history.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.code && item.code.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [history, searchTerm]);

  const paginatedHistory = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredHistory.slice(start, start + itemsPerPage);
  }, [filteredHistory, page]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredHistory.length / itemsPerPage));
  }, [filteredHistory]);

  // Reset page when search term changes
  useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  return (
    <div className="space-y-4 pt-4 border-t border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <History className="w-5 h-5 text-purple-500 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="text-xl font-black text-foreground tracking-tight">Permintaan Label Aktif</h3>
            <p className="text-muted-foreground text-xs font-medium">Log antrean cetak Anda yang sedang diajukan dan menunggu dicetak oleh Admin.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-60 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-purple-500 transition-colors" />
            <Input
              placeholder="Cari riwayat..."
              className="pl-9 pr-3 h-10 bg-card border-border rounded-xl focus:ring-purple-500/20 focus:border-purple-500/50 transition-all font-medium text-foreground text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={fetchHistory}
            className="h-10 w-10 bg-card border-border text-muted-foreground hover:text-foreground rounded-xl"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-purple-500 dark:text-purple-400" : ""}`} />
          </Button>
        </div>
      </div>

      <Card className="border-border bg-card rounded-2xl overflow-hidden shadow-xs">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="py-4 px-6 font-black text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Tanggal Diajukan</TableHead>
                  <TableHead className="py-4 font-black text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Nama Barang</TableHead>
                  <TableHead className="py-4 font-black text-[9px] uppercase tracking-[0.2em] text-muted-foreground text-center">Barcode</TableHead>
                  <TableHead className="py-4 text-center font-black text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Jumlah (Qty)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-16">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs text-muted-foreground font-medium">Memuat antrean...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredHistory.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-16 text-muted-foreground text-xs font-medium italic">
                      Belum ada permintaan label aktif.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedHistory.map((item) => (
                    <TableRow key={item.id} className="border-border hover:bg-muted/30 transition-all duration-200 group">
                      <TableCell className="py-4 px-6">
                        <span className="font-bold text-muted-foreground text-xs group-hover:text-foreground">
                          {format(new Date(item.createdAt), "dd MMM yyyy, HH:mm", { locale: localeId })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-black text-sm text-foreground uppercase group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          {item.name}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="font-mono text-muted-foreground text-xs font-bold group-hover:text-foreground">
                          {item.code || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="font-bold text-foreground text-xs bg-muted py-1 px-3 rounded-full border border-border">
                          {item.qty} pcs
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {filteredHistory.length > itemsPerPage && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/20">
              <span className="text-xs text-slate-500 font-medium">Halaman {page} dari {totalPages}</span>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPage(p => Math.max(1, p - 1))} 
                  disabled={page === 1} 
                  className="bg-transparent border-white/10 text-white hover:bg-white/5 h-8 w-8 p-0 rounded-lg"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                  disabled={page === totalPages} 
                  className="bg-transparent border-white/10 text-white hover:bg-white/5 h-8 w-8 p-0 rounded-lg"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
