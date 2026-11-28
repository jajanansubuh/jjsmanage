import { useState, useEffect, useMemo } from "react";
import { FileText, Search, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";

interface TransactionTabProps {
  loading: boolean;
  userRole: string | null;
  filteredReports: any[];
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  onSelectNote: (noteNumber: string) => void;
  onDeleteNote: (noteNumber: string) => void;
}

export function TransactionTab({
  loading,
  userRole,
  filteredReports,
  searchTerm,
  setSearchTerm,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onSelectNote,
  onDeleteNote
}: TransactionTabProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, startDate, endDate]);

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const pageTotals = useMemo(() => {
    return paginatedReports.reduce(
      (acc, r) => ({
        profit80: acc.profit80 + (Number(r.profit80) || 0),
        profit20: acc.profit20 + (Number(r.profit20) || 0),
      }),
      { profit80: 0, profit20: 0 }
    );
  }, [paginatedReports]);

  return (
    <Card className="border border-border bg-card rounded-2xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="p-6 md:p-8 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-6 bg-muted/20">
        <div>
          <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            Riwayat Transaksi
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs font-medium mt-1">Dikelompokkan berdasarkan nomor nota.</CardDescription>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
            className="h-12 w-full sm:w-auto"
          />

          <div className="relative group w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
            <Input placeholder={userRole === "SUPPLIER" ? "Cari nota..." : "Cari nota/catatan..."} className="pl-11 pr-4 h-12 w-full bg-card border border-border rounded-2xl focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-300 text-foreground placeholder:text-muted-foreground" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/80 backdrop-blur-md">
            <TableRow className="border-b border-border">
              <TableHead className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Tanggal</TableHead>
              <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">No Nota</TableHead>
              {userRole !== "SUPPLIER" && <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Catatan</TableHead>}
              <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Mitra JJS</TableHead>
              <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Toko</TableHead>
              <TableHead className="py-4 text-right px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={userRole === "SUPPLIER" ? 5 : 6} className="text-center py-16 text-muted-foreground font-medium">Memuat data...</TableCell></TableRow>
            ) : paginatedReports.length === 0 ? (
              <TableRow><TableCell colSpan={userRole === "SUPPLIER" ? 5 : 6} className="text-center py-16 text-muted-foreground italic font-medium">Tidak ada data transaksi.</TableCell></TableRow>
            ) : (
              paginatedReports.map((r) => (
                <TableRow key={r.id} className="border-b border-border hover:bg-muted/50 transition-colors duration-150 group cursor-pointer" onClick={() => onSelectNote(r.noteNumber)}>
                  <TableCell className="py-4 px-6 font-semibold text-foreground text-sm">{format(new Date(r.date), "dd MMM yyyy", { locale: id })}</TableCell>
                  <TableCell className="py-4">
                    <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-lg inline-block group-hover:bg-blue-500/20 transition-colors">
                      {r.noteNumber || "-"}
                    </span>
                  </TableCell>
                  {userRole !== "SUPPLIER" && <TableCell className="py-4 text-slate-700 dark:text-slate-400 font-medium text-xs max-w-[200px] truncate">{r.notes || "-"}</TableCell>}
                  <TableCell className="py-4 text-emerald-600 dark:text-emerald-400 font-bold text-sm tabular-nums">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(r.profit80)}</TableCell>
                  <TableCell className="py-4 text-blue-600 dark:text-blue-400 font-bold text-sm tabular-nums">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(r.profit20)}</TableCell>
                  <TableCell className="py-4 text-right px-6">
                    <Button variant="ghost" size="icon" className="hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all" onClick={(e) => { e.stopPropagation(); onDeleteNote(r.noteNumber); }}>
                      <Trash2 className="w-4 h-4 text-muted-foreground hover:text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          {paginatedReports.length > 0 && (
            <TableFooter className="bg-emerald-500/10 border-t-2 border-emerald-500/30">
              <TableRow>
                <TableCell colSpan={userRole !== "SUPPLIER" ? 3 : 2} className="py-4 px-6 font-bold text-foreground text-xs uppercase tracking-wider">
                  TOTAL HALAMAN INI ({paginatedReports.length} Nota)
                </TableCell>
                <TableCell className="py-4 font-black text-emerald-600 dark:text-emerald-400 text-sm tabular-nums">
                  {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(pageTotals.profit80)}
                </TableCell>
                <TableCell className="py-4 font-black text-blue-600 dark:text-blue-400 text-sm tabular-nums">
                  {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(pageTotals.profit20)}
                </TableCell>
                <TableCell className="py-4 px-6"></TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between p-6 border-t border-border bg-muted/20">
            <p className="text-xs text-muted-foreground font-medium">
              Halaman <span className="text-foreground font-bold">{currentPage}</span> dari <span className="text-foreground font-bold">{totalPages}</span> ({filteredReports.length} transaksi)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="h-10 w-10 border border-border rounded-xl text-muted-foreground hover:text-foreground bg-card hover:bg-muted disabled:opacity-40 transition-all flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="h-10 w-10 border border-border rounded-xl text-muted-foreground hover:text-foreground bg-card hover:bg-muted disabled:opacity-40 transition-all flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

