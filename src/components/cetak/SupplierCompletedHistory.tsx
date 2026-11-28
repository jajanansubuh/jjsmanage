"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  History,
  Search,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Package,
  Calendar,
  Printer,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface HistoryItem {
  name: string;
  code: string | null;
  qty: number;
}

interface PrintHistoryRecord {
  id: string;
  supplierId: string;
  supplier: { name: string };
  itemCount: number;
  totalQty: number;
  items: string | HistoryItem[];
  completedAt: string;
  status?: "PENDING" | "DONE";
}

export function SupplierCompletedHistory() {
  const [history, setHistory] = useState<PrintHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedDateGroup, setSelectedDateGroup] = useState<{
    dateKey: string;
    formattedDate: string;
    records: PrintHistoryRecord[];
  } | null>(null);
  const [modalSearchTerm, setModalSearchTerm] = useState("");

  useEffect(() => {
    if (selectedDateGroup === null) {
      setModalSearchTerm("");
    }
  }, [selectedDateGroup]);

  const handleOpenDateModal = (dateKey: string, formattedDate: string, records: PrintHistoryRecord[]) => {
    setSelectedDateGroup({ dateKey, formattedDate, records });
  };

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/print-queue/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Gagal memuat riwayat cetak selesai:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const parseItems = (items: string | HistoryItem[]): HistoryItem[] => {
    if (typeof items === "string") {
      try {
        return JSON.parse(items);
      } catch {
        return [];
      }
    }
    return items;
  };

  const filteredModalRecords = useMemo(() => {
    if (!selectedDateGroup) return [];
    if (!modalSearchTerm) return selectedDateGroup.records;

    const q = modalSearchTerm.toLowerCase();
    return selectedDateGroup.records.filter((record) => {
      const items = parseItems(record.items);
      return items.some(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.code && item.code.toLowerCase().includes(q))
      );
    });
  }, [selectedDateGroup, modalSearchTerm]);

  const modalSessions = useMemo(() => {
    if (filteredModalRecords.length === 0) return [];
    
    // Sort chronological (ascending) first to assign session numbers
    const chronologicalRecords = [...filteredModalRecords].sort(
      (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    );

    interface SessionGroup {
      id: string;
      sessionNumber: number;
      completedAt: string;
      records: PrintHistoryRecord[];
    }

    const sessionGroups: SessionGroup[] = [];
    
    chronologicalRecords.forEach((record) => {
      const recordTime = new Date(record.completedAt).getTime();
      // Find if there is an existing session group within 10 seconds (10000 ms)
      const group = sessionGroups.find(
        (g) => Math.abs(new Date(g.completedAt).getTime() - recordTime) <= 10000
      );

      if (group) {
        group.records.push(record);
      } else {
        sessionGroups.push({
          id: `session-${record.id}`,
          sessionNumber: sessionGroups.length + 1,
          completedAt: record.completedAt,
          records: [record]
        });
      }
    });

    // Return sessions in descending order (highest session number first)
    return sessionGroups.reverse();
  }, [filteredModalRecords]);

  const filteredHistory = useMemo(() => {
    if (!searchTerm) return history;
    const q = searchTerm.toLowerCase();
    return history.filter((record) => {
      const items = parseItems(record.items);
      return items.some(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.code && item.code.toLowerCase().includes(q))
      );
    });
  }, [history, searchTerm]);

  const groupedHistory = useMemo(() => {
    const groups: Record<string, PrintHistoryRecord[]> = {};
    filteredHistory.forEach((record) => {
      const dateKey = format(new Date(record.completedAt), "yyyy-MM-dd");
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(record);
    });
    return groups;
  }, [filteredHistory]);

  const stats = useMemo(() => {
    const totalItems = history.reduce((sum, h) => sum + h.itemCount, 0);
    const totalQty = history.reduce((sum, h) => sum + h.totalQty, 0);
    return {
      totalSessions: history.length,
      totalItems,
      totalQty,
    };
  }, [history]);

  return (
    <div className="space-y-6 pt-6 border-t border-border no-print">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20 shadow-lg shadow-purple-950/20">
            <History className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h3 className="text-xl font-black text-foreground tracking-tight">
              Riwayat Cetak Label
            </h3>
            <p className="text-muted-foreground text-xs font-medium">
              Riwayat pengajuan cetak label Anda beserta statusnya (Antrean / Selesai).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64 group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-purple-400 transition-colors" />
            <Input
              placeholder="Cari barang tercetak..."
              className="pl-10 pr-4 h-11 bg-card border border-border rounded-xl focus:border-purple-500/30 focus:ring-4 focus:ring-purple-500/10 transition-all duration-300 font-medium text-foreground text-xs placeholder:text-muted-foreground"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={fetchHistory}
            className="h-11 w-11 bg-card border border-border hover:border-purple-500/30 text-muted-foreground hover:text-foreground rounded-xl transition-all duration-200"
            disabled={loading}
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin text-purple-400" : ""}`}
            />
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Sessions Stat Card */}
        <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 hover:border-purple-500/20 hover:shadow-sm hover:-translate-y-0.5 group">
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/15 group-hover:scale-105 transition-transform duration-300">
            <Printer className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
              Sesi Cetak
            </p>
            <p className="text-xl font-black text-foreground tracking-tight mt-0.5">
              {stats.totalSessions}
            </p>
          </div>
        </div>

        {/* Total Items Stat Card */}
        <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 hover:border-emerald-500/20 hover:shadow-sm hover:-translate-y-0.5 group">
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 group-hover:scale-105 transition-transform duration-300">
            <Package className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
              Total Barang
            </p>
            <p className="text-xl font-black text-foreground tracking-tight mt-0.5">
              {stats.totalItems}
            </p>
          </div>
        </div>

        {/* Total Qty Stat Card */}
        <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 hover:border-amber-500/20 hover:shadow-sm hover:-translate-y-0.5 group">
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/15 group-hover:scale-105 transition-transform duration-300">
            <Calendar className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
              Total Qty
            </p>
            <p className="text-xl font-black text-foreground tracking-tight mt-0.5">
              {stats.totalQty}
            </p>
          </div>
        </div>
      </div>

      {/* History List */}
      <Card className="border border-border bg-card rounded-2xl overflow-hidden shadow-xs">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20">
              <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-muted-foreground font-medium">
                Memuat riwayat...
              </span>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground text-sm font-medium italic">
              Belum ada riwayat cetak.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {Object.entries(groupedHistory).map(([dateKey, records]) => {
                const dateObj = new Date(dateKey);
                const formattedDate = format(dateObj, "EEEE, dd MMMM yyyy", { locale: localeId });

                return (
                  <div key={dateKey} className="p-0">
                    {/* Date Section Header Button */}
                    <button
                      onClick={() => handleOpenDateModal(dateKey, formattedDate, records)}
                      className="w-full bg-card hover:bg-muted/50 px-6 py-3 border-y border-border first:border-t-0 flex items-center justify-between group transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-purple-500 dark:text-purple-400 group-hover:scale-105 transition-transform" />
                        <span className="text-xs font-black uppercase tracking-wider text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          {formattedDate}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[9px] font-black tracking-wider bg-muted text-muted-foreground border border-border uppercase">
                          {records.length} Sesi
                        </span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog Modal */}
      <Dialog open={selectedDateGroup !== null} onOpenChange={(open) => { if (!open) setSelectedDateGroup(null); }}>
        <DialogContent className="sm:max-w-4xl w-[90vw] bg-card border border-border text-foreground shadow-2xl overflow-hidden rounded-3xl flex flex-col max-h-[85vh] p-0">
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-border bg-muted/20">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-xl md:text-2xl font-black text-foreground flex items-center gap-3">
                <Calendar className="w-5 h-5 md:w-6 md:h-6 text-purple-500 dark:text-purple-400" />
                {selectedDateGroup?.formattedDate}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm font-medium mt-2">
                Riwayat sesi cetak pada tanggal ini ({filteredModalRecords.length} Sesi)
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Sub-header with Search Filter */}
          <div className="px-6 md:px-8 py-4 border-b border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Daftar Sesi Cetak
            </span>
            <div className="relative w-full sm:w-80 group shrink-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-purple-500 transition-colors" />
              <Input
                placeholder="Cari barang..."
                className="pl-10 pr-12 h-10 bg-card border border-border rounded-xl focus:border-purple-500/30 focus:ring-4 focus:ring-purple-500/10 transition-all font-medium text-foreground text-xs placeholder:text-muted-foreground"
                value={modalSearchTerm}
                onChange={(e) => setModalSearchTerm(e.target.value)}
              />
              {modalSearchTerm && (
                <button
                  onClick={() => setModalSearchTerm("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-black tracking-wider uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          
          {/* Scrollable Sesi List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 space-y-6">
            {modalSessions.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm font-medium italic">
                Tidak ada sesi atau barang yang cocok.
              </div>
            ) : (
              modalSessions.map((session) => (
                <div key={session.id} className="space-y-3">
                  {/* Session Heading */}
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <span className="text-xs font-black text-purple-600 dark:text-purple-400 tracking-wider uppercase">
                      Sesi {session.sessionNumber}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-bold">
                      Pukul {format(new Date(session.completedAt), "HH:mm")} WIB
                    </span>
                  </div>

                  <div className="space-y-3">
                    {session.records.map((record) => {
                      const allItems = parseItems(record.items);
                      const filteredItems = modalSearchTerm
                        ? allItems.filter(
                            (item) =>
                              item.name.toLowerCase().includes(modalSearchTerm.toLowerCase()) ||
                              (item.code && item.code.toLowerCase().includes(modalSearchTerm.toLowerCase()))
                          )
                        : allItems;

                      const isExpanded = expandedId === record.id;
                      const showItems = isExpanded || (!!modalSearchTerm && filteredItems.length > 0);

                      return (
                        <div
                          key={record.id}
                          className="bg-card border border-border rounded-2xl overflow-hidden transition-all duration-200 hover:border-purple-500/30"
                        >
                          {/* Session Header Row */}
                          <button
                            onClick={() =>
                              setExpandedId(isExpanded ? null : record.id)
                            }
                            className="w-full flex items-center justify-between px-6 py-4 text-left group cursor-pointer"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <div className="flex-shrink-0 w-10 h-10 rounded-xl border border-purple-500/20 bg-purple-500/5 flex items-center justify-center shadow-inner text-purple-500 dark:text-purple-400">
                                <Printer className="w-5 h-5" />
                              </div>
                              <div className="min-w-0 flex flex-col gap-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-black text-foreground text-sm truncate group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors uppercase leading-none">
                                    Pukul {format(new Date(record.completedAt), "HH:mm")} WIB
                                  </p>
                                  {record.status === "PENDING" ? (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black tracking-wider bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20 uppercase leading-none">
                                      Antrean
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase leading-none">
                                      Selesai
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-muted-foreground font-semibold leading-none mt-0.5">
                                  {record.itemCount} barang • {record.totalQty} pcs
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              {showItems ? (
                                <ChevronUp className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                              )}
                            </div>
                          </button>

                          {/* Session Detail (Items) */}
                          {showItems && (
                            <div className="px-6 pb-5 animate-in slide-in-from-top-2 duration-300">
                              <div className="bg-muted/30 rounded-2xl border border-border overflow-hidden shadow-xs">
                                <div className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1fr_130px_70px] gap-3 sm:gap-4 px-4 sm:px-5 py-3 bg-muted/60 border-b border-border items-center">
                                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                    Nama Barang
                                  </span>
                                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground text-center min-w-[85px] sm:min-w-0">
                                    Barcode
                                  </span>
                                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right min-w-[50px] sm:min-w-0">
                                    Qty
                                  </span>
                                </div>
                                <div className="divide-y divide-border max-h-60 overflow-y-auto custom-scrollbar">
                                  {filteredItems.map((item, idx) => (
                                    <div
                                      key={idx}
                                      className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1fr_130px_70px] gap-3 sm:gap-4 px-4 sm:px-5 py-3 hover:bg-muted/50 transition-colors items-center"
                                    >
                                      <span className="text-xs font-bold text-foreground break-words uppercase leading-snug">
                                        {item.name}
                                      </span>
                                      <span className="text-[11px] sm:text-xs font-mono text-muted-foreground text-center min-w-[85px] sm:min-w-0 whitespace-nowrap">
                                        {item.code || "—"}
                                      </span>
                                      <span className="text-xs font-black text-foreground text-right min-w-[50px] sm:min-w-0 whitespace-nowrap">
                                        {item.qty} <span className="text-[9px] font-medium text-muted-foreground">pcs</span>
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
