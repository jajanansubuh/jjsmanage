"use client";

import { useState, useMemo, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";

// Hooks
import { useProductsData, normalizeName, AggregatedProduct } from "./hooks/use-products-data";

// Components
import { ProductHeader } from "@/components/produk/ProductHeader";
import { ProductStats } from "@/components/produk/ProductStats";
import { ProductFilters } from "@/components/produk/ProductFilters";
import { ProductTable } from "@/components/produk/ProductTable";

// Server actions
import { syncProductsFromReportsAction } from "@/lib/actions/products";
import { useSession } from "@/components/providers/session-provider";

export default function ProductsPage() {
  const { user } = useSession();
  const isDemo = Boolean(user?.isDemo);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [searchScope, setSearchScope] = useState<"all" | "name" | "supplier">("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return {
      from: yesterday,
      to: yesterday
    };
  });
  const [sortConfig, setSortConfig] = useState<{ key: keyof AggregatedProduct; direction: "asc" | "desc" } | null>({ key: "totalJual", direction: "desc" });
  const [isExporting, setIsExporting] = useState(false);

  // Auto-sync products from reports on page load (skip in demo mode)
  useEffect(() => {
    if (isDemo) return;
    const syncOnLoad = async () => {
      try {
        await syncProductsFromReportsAction();
      } catch {
        // Silently fail - don't disrupt page load
      }
    };
    syncOnLoad();
  }, [isDemo]);

  // Jika user memilih "Semua Produk (Tanpa Tanggal)", kita kirim dateRange undefined ke API
  const queryDateRange = isAllSelected ? undefined : dateRange;
  const { loading, error, products, suppliers, role, refresh } = useProductsData(queryDateRange);

  const handleSort = (key: keyof AggregatedProduct) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const filteredProducts = useMemo(() => {
    const isCjrSalad = (p: AggregatedProduct) => {
      const supplierLabel = String(p.supplierName || "").trim().toUpperCase();
      return supplierLabel === "CJR" && normalizeName(p.name).includes("SALAD");
    };

    const result = products
      .filter((p) => !isCjrSalad(p))
      .filter((p) => {
        if (!searchTerm.trim()) return true;
        const query = searchTerm.toLowerCase();

        if (searchScope === "name") {
          return p.name.toLowerCase().includes(query);
        }
        if (searchScope === "supplier") {
          return p.supplierName && p.supplierName.toLowerCase().includes(query);
        }
        
        // Scope "all"
        return p.name.toLowerCase().includes(query) || 
          (p.code && p.code.toLowerCase().includes(query)) ||
          (p.supplierName && p.supplierName.toLowerCase().includes(query));
      });

    if (sortConfig) {
      result.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];

        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortConfig.direction === "asc"
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        }

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortConfig.direction === "asc" ? valA - valB : valB - valA;
        }

        return 0;
      });
    }

    return result;
  }, [products, searchTerm, searchScope, sortConfig]);

  const stats = useMemo(() => {
    const totalSoldRaw = products.reduce((acc, p) => acc + p.totalJual, 0);
    return {
      totalItems: products.length,
      totalSold: totalSoldRaw.toFixed(2),
      avgSellRate: products.length > 0
        ? (products.reduce((acc, p) => acc + (p.totalBeli > 0 ? (p.totalJual / p.totalBeli) * 100 : 0), 0) / products.length).toFixed(1)
        : "0"
    };
  }, [products]);

  const handleExport = () => {
    setIsExporting(true);
    try {
      const dataToExport = products.map(p => ({
        "Kode Barang": p.code || "",
        "Nama Barang": p.name,
        "Suplier": p.supplierName || "Tanpa Suplier",
        "Total Beli": p.totalBeli,
        "Total Jual": p.totalJual,
        "Reture Jual": p.totalRetureJual,
        "Persentase": ((p.totalJual / (p.totalBeli || 1)) * 100).toFixed(1) + "%"
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Produk");
      XLSX.writeFile(wb, `Katalog_Produk_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
      toast.success("Data berhasil diekspor");
    } catch {
      toast.error("Gagal mengekspor data");
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-medium animate-pulse">Menganalisa data produk...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-foreground">Oops! Terjadi Kesalahan</h3>
        <p className="text-slate-400 max-w-md">{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-4 bg-blue-600 hover:bg-blue-700 rounded-xl">
          Coba Lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 w-full max-w-[1800px] mx-auto pb-10 px-4">
      <ProductHeader 
        onExport={handleExport}
        isExporting={isExporting}
        userRole={role}
      />

      <ProductStats stats={stats} />

      <ProductFilters 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        dateRange={dateRange}
        setDateRange={setDateRange}
        onShowAll={() => setIsAllSelected(prev => !prev)}
        isAllSelected={isAllSelected}
        searchScope={searchScope}
        setSearchScope={setSearchScope}
      />

      <ProductTable 
        products={filteredProducts}
        sortConfig={sortConfig}
        onSort={handleSort}
        isAdmin={role?.toUpperCase() === "ADMIN" && !isDemo}
        suppliers={suppliers}
        onSuccess={refresh}
      />
    </div>
  );
}
