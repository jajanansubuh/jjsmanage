import { ArrowUpDown, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DepositItem } from "@/app/(dashboard)/deposits/hooks/use-deposits-data";

interface DepositsTableProps {
  filteredAndSortedData: DepositItem[];
  loading: boolean;
  role: string | null;
  sortConfig: { key: keyof DepositItem; direction: "asc" | "desc" } | null;
  onValidate: (id: string) => void;
  onSort: (key: keyof DepositItem) => void;
}

export function DepositsTable({
  filteredAndSortedData,
  loading,
  role,
  sortConfig,
  onSort,
  onValidate
}: DepositsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedData.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  
  const paginatedData = filteredAndSortedData.slice(
    (safeCurrentPage - 1) * itemsPerPage,
    safeCurrentPage * itemsPerPage
  );

  const getSortIcon = (key: keyof DepositItem) => {
    if (!sortConfig || sortConfig.key !== key) return <ArrowUpDown className="w-3 h-3 text-slate-600 group-hover:text-emerald-400 transition-colors" />;
    return sortConfig.direction === "asc" ? <ArrowUpDown className="w-3 h-3 text-emerald-400" /> : <ArrowUpDown className="w-3 h-3 text-emerald-400 rotate-180" />;
  };

  const paginationUi =
    filteredAndSortedData.length > itemsPerPage ? (
      <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-card">
        <span className="text-xs text-muted-foreground font-medium">
          Halaman {safeCurrentPage} dari {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={safeCurrentPage === 1}
            className="border-border text-foreground hover:bg-muted h-8 w-8 p-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={safeCurrentPage === totalPages}
            className="border-border text-foreground hover:bg-muted h-8 w-8 p-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    ) : null;
  return (
    <>
      {/* Mobile View */}
      <div className="md:hidden space-y-4">
        {loading ? (
          <div className="bg-card rounded-xl p-12 text-center border border-border shadow-sm">
             <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
             <p className="text-muted-foreground font-medium">Memuat data...</p>
          </div>
        ) : filteredAndSortedData.length === 0 ? (
          <div className="bg-card rounded-xl p-12 text-center border border-border shadow-sm">
            <p className="text-muted-foreground font-medium italic">Tidak ada transaksi pada tanggal ini.</p>
          </div>
        ) : (
          <>
            {paginatedData.map((item) => (
            <Card key={item.id} className="bg-card border-border rounded-xl overflow-hidden group shadow-xs">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      {role === "SUPPLIER" ? "Keterangan" : "Nama UMKM"}
                    </span>
                    <h4 className="text-lg font-black text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors uppercase truncate max-w-[200px]">
                      {item.name}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block mb-1">
                      {role === "SUPPLIER" ? "Pendapatan" : "Total Setor"}
                    </span>
                    <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(item.dailyProfit)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      {role === "SUPPLIER" ? "Tanggal" : "Pemilik"}
                    </span>
                    <p className="text-sm font-bold text-foreground">
                      {item.ownerName || "—"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      {role === "SUPPLIER" ? "Waktu" : "Metode"}
                    </span>
                    <p className={cn(
                      "text-sm font-black",
                      role === "SUPPLIER" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                    )}>
                      {role === "SUPPLIER" ? "TERVALIDASI" : (item.bankName || "CASH")}
                    </p>
                  </div>
                  <div className="space-y-1 col-span-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      {role === "SUPPLIER" ? "Nomor Nota" : "No Rekening"}
                    </span>
                    <p className="text-sm font-mono font-bold text-foreground/80">
                      {item.accountNumber || "—"}
                    </p>
                  </div>
                </div>

                {role !== "SUPPLIER" && (
                  <div className="mt-5 pt-5 border-t border-border flex gap-2">
                    {!item.isValidated ? (
                      <Button
                        onClick={() => onValidate(item.id)}
                        className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Validasi
                      </Button>
                    ) : (
                      <div className="flex-1 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-widest">
                        <CheckCircle2 className="w-4 h-4" /> Tervalidasi
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          {paginationUi}
        </>
        )}
      </div>

      {/* Desktop View */}
      <Card className="hidden md:block border-border bg-card rounded-xl overflow-hidden shadow-sm relative z-10">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="py-6 px-8 cursor-pointer group" onClick={() => onSort("name")}>
                    <div className="flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">
                      {role === "SUPPLIER" ? "Keterangan / Nota" : "Nama UMKM"} {getSortIcon("name")}
                    </div>
                  </TableHead>
                  <TableHead className="py-6 cursor-pointer group" onClick={() => onSort("ownerName")}>
                    <div className="flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">
                      {role === "SUPPLIER" ? "Tanggal" : "Pemilik"} {getSortIcon("ownerName")}
                    </div>
                  </TableHead>
                  <TableHead className="py-6 cursor-pointer group" onClick={() => onSort("bankName")}>
                    <div className="flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">
                      {role === "SUPPLIER" ? "Waktu" : "Bank"} {getSortIcon("bankName")}
                    </div>
                  </TableHead>
                  <TableHead className="py-6 cursor-pointer group" onClick={() => onSort("accountNumber")}>
                    <div className="flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">
                      {role === "SUPPLIER" ? "Nomor Nota" : "No Rekening"} {getSortIcon("accountNumber")}
                    </div>
                  </TableHead>
                  <TableHead className="py-6 px-8 text-right cursor-pointer group" onClick={() => onSort("dailyProfit")}>
                    <div className="flex items-center justify-end gap-2 font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">
                      {role === "SUPPLIER" ? "Pendapatan" : "Total Setor"} {getSortIcon("dailyProfit")}
                    </div>
                  </TableHead>
                  {role !== "SUPPLIER" && (
                    <TableHead className="py-6 px-8 text-center">
                      <div className="font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        Validasi
                      </div>
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-24">
                      <div className="flex flex-col items-center gap-3 text-muted-foreground">
                        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                        <span className="font-medium">Memuat data transaksi...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredAndSortedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-24 text-muted-foreground font-medium italic">
                      Tidak ada transaksi pada tanggal ini.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((item) => (
                    <TableRow key={item.id} className="border-border hover:bg-muted/50 transition-all duration-500 group relative">
                      <TableCell className="py-6 px-8 relative overflow-hidden">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-0 bg-emerald-500 group-hover:h-1/2 transition-all duration-500 rounded-r-full" />
                        <span className="font-black text-lg text-foreground tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-all duration-300 uppercase">
                          {item.name}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-bold text-foreground group-hover:text-foreground transition-colors">
                          {item.ownerName || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 px-8">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            role === "SUPPLIER" ? "bg-emerald-500" : "bg-blue-500"
                          )} />
                          <span className={cn(
                            "font-black tracking-wider uppercase transition-colors",
                            role === "SUPPLIER" ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                          )}>
                            {role === "SUPPLIER" ? "TERVALIDASI" : (item.bankName || "CASH")}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-muted-foreground font-semibold group-hover:text-foreground transition-colors">
                          {item.accountNumber || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <span className="font-black text-xl tracking-tighter text-emerald-600 dark:text-emerald-400 transition-all duration-500 group-hover:scale-105 inline-block origin-right">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            minimumFractionDigits: 0
                          }).format(item.dailyProfit)}
                        </span>
                      </TableCell>
                      {role !== "SUPPLIER" && (
                        <TableCell className="text-center px-8">
                          {item.isValidated ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider border border-emerald-500/20">
                              Tervalidasi
                            </span>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onValidate(item.id)}
                              className="h-8 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 transition-all font-bold text-xs"
                            >
                              Validasi
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        {paginationUi}
      </Card>
    </>
  );
}
