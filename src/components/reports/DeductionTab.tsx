import { useState, useEffect, useMemo } from "react";
import { History, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";

interface DeductionTabProps {
  filteredDeductions: any[];
  deductionSearch: string;
  setDeductionSearch: (val: string) => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  onSelectDeduction: (d: any) => void;
  onExport: () => void;
  onPrint: () => void;
}

export function DeductionTab({
  filteredDeductions,
  deductionSearch,
  setDeductionSearch,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onSelectDeduction,
}: DeductionTabProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [deductionSearch, startDate, endDate]);

  const totalPages = Math.ceil(filteredDeductions.length / itemsPerPage);
  const paginatedDeductions = filteredDeductions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const pageTotals = useMemo(() => {
    return paginatedDeductions.reduce(
      (acc, d) => {
        const sc = Number(d.serviceCharge) || 0;
        const kk = Number(d.kukuluban) || 0;
        return {
          serviceCharge: acc.serviceCharge + sc,
          kukuluban: acc.kukuluban + kk,
          totalDeduction: acc.totalDeduction + sc + kk,
        };
      },
      { serviceCharge: 0, kukuluban: 0, totalDeduction: 0 }
    );
  }, [paginatedDeductions]);

  return (
    <Card className="border border-border bg-card rounded-2xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="p-6 md:p-8 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-6 bg-muted/20">
        <div>
          <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400">
              <History className="w-5 h-5" />
            </div>
            Riwayat Potongan
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs font-medium mt-1">Arsip rincian biaya layanan dan iuran supplier.</CardDescription>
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
            <Input placeholder="Cari nota/supplier..." className="pl-11 pr-4 h-12 w-full bg-card border border-border rounded-2xl focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-300 text-foreground placeholder:text-muted-foreground" value={deductionSearch} onChange={(e) => setDeductionSearch(e.target.value)} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/80 backdrop-blur-md">
            <TableRow className="border-b border-border">
              <TableHead className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Tanggal</TableHead>
              <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">No. Nota</TableHead>
              <TableHead className="py-4 text-right text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">S.Charge</TableHead>
              <TableHead className="py-4 text-right text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Kukuluban</TableHead>
              <TableHead className="py-4 text-right px-6 text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Potongan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedDeductions.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-16 text-muted-foreground italic font-medium">Tidak ada riwayat potongan dalam periode ini.</TableCell></TableRow>
            ) : (
              paginatedDeductions.map((d) => {
                const totalDeduction = (d.serviceCharge || 0) + (d.kukuluban || 0);
                const noteNum = d.deductionNoteNumber || (d.deductionDate ? `POT-${format(new Date(d.deductionDate), "ddMMyy")}` : d.noteNumber || "-");
                return (
                  <TableRow
                    key={d.id}
                    className="border-b border-border hover:bg-muted/50 cursor-pointer transition-colors duration-150 group"
                    onClick={() => onSelectDeduction(d)}
                  >
                    <TableCell className="py-4 px-6 font-semibold text-foreground text-sm whitespace-nowrap">
                      {format(new Date(d.deductionDate || d.date || d.createdAt), "dd MMM yyyy", { locale: id })}
                    </TableCell>
                    <TableCell className="py-4">
                      <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-lg inline-block group-hover:bg-rose-500/20 transition-colors">
                        {noteNum}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 text-right font-medium text-rose-600 dark:text-rose-400 text-sm tabular-nums">{new Intl.NumberFormat("id-ID").format(d.serviceCharge || 0)}</TableCell>
                    <TableCell className="py-4 text-right font-medium text-amber-600 dark:text-amber-400 text-sm tabular-nums">{new Intl.NumberFormat("id-ID").format(d.kukuluban || 0)}</TableCell>
                    <TableCell className="py-4 text-right px-6 font-black text-foreground text-sm tabular-nums">{new Intl.NumberFormat("id-ID").format(totalDeduction)}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
          {paginatedDeductions.length > 0 && (
            <TableFooter className="bg-rose-500/10 border-t-2 border-rose-500/30">
              <TableRow>
                <TableCell colSpan={2} className="py-4 px-6 font-bold text-foreground text-xs uppercase tracking-wider">
                  TOTAL HALAMAN INI ({paginatedDeductions.length} Potongan)
                </TableCell>
                <TableCell className="py-4 text-right font-bold text-rose-600 dark:text-rose-400 text-sm tabular-nums">
                  {new Intl.NumberFormat("id-ID").format(pageTotals.serviceCharge)}
                </TableCell>
                <TableCell className="py-4 text-right font-bold text-amber-600 dark:text-amber-400 text-sm tabular-nums">
                  {new Intl.NumberFormat("id-ID").format(pageTotals.kukuluban)}
                </TableCell>
                <TableCell className="py-4 text-right px-6 font-black text-foreground text-base tabular-nums">
                  {new Intl.NumberFormat("id-ID").format(pageTotals.totalDeduction)}
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between p-6 border-t border-border bg-muted/20">
            <p className="text-xs text-muted-foreground font-medium">
              Halaman <span className="text-foreground font-bold">{currentPage}</span> dari <span className="text-foreground font-bold">{totalPages}</span> ({filteredDeductions.length} potongan)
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

