import { differenceInDays, format, startOfWeek, startOfYear, subDays, subWeeks } from "date-fns";
import { id as localeId } from "date-fns/locale";

export const DEMO_SUPPLIER_ID = "demo-sup-1";

export interface DemoSupplier {
  id: string;
  name: string;
  ownerName: string | null;
  bankName: string | null;
  accountNumber: string | null;
  balance: number;
  validatedBalance: number;
  createdAt: string;
  updatedAt: string;
  users?: Array<{ id: string; isCredentialsChanged: boolean }>;
}

export interface DemoCashier {
  id: string;
  name: string;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export interface DemoProduct {
  id: string;
  name: string;
  code: string | null;
  supplierId: string;
  supplier: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface DemoReportItem {
  name: string;
  qtyBeli: number;
  qtyJual: number;
  retureJual: number;
}

export interface DemoReport {
  id: string;
  date: string;
  supplierId: string;
  revenue: number;
  profit80: number;
  profit20: number;
  barcode: number;
  cost: number;
  kukuluban: number;
  serviceCharge: number;
  tabungan: number;
  noteNumber: string | null;
  notes: string | null;
  items: DemoReportItem[];
  deductionDate: string | null;
  deductionNoteNumber: string | null;
  savingsDate: string | null;
  savingsNoteNumber: string | null;
  isValidated: boolean;
  createdAt: string;
  updatedAt: string;
  supplier: DemoSupplier;
}

const nowIso = new Date().toISOString();

export const DEMO_SUPPLIERS: DemoSupplier[] = [
  {
    id: "demo-sup-1",
    name: "UMKM Kue Subuh Nusantara",
    ownerName: "Ibu Sari (Demo)",
    bankName: "BCA",
    accountNumber: "0001-0000-0001",
    balance: 2450000,
    validatedBalance: 1950000,
    createdAt: nowIso,
    updatedAt: nowIso,
    users: [{ id: "demo-u-1", isCredentialsChanged: true }],
  },
  {
    id: "demo-sup-2",
    name: "Dapur Risol Berkah",
    ownerName: "Pak Budi (Demo)",
    bankName: "BRI",
    accountNumber: "0002-0000-0002",
    balance: 1820000,
    validatedBalance: 1500000,
    createdAt: nowIso,
    updatedAt: nowIso,
    users: [{ id: "demo-u-2", isCredentialsChanged: true }],
  },
  {
    id: "demo-sup-3",
    name: "Snack Tradisional Melati",
    ownerName: "Ibu Dewi (Demo)",
    bankName: "MANDIRI",
    accountNumber: "0003-0000-0003",
    balance: 1340000,
    validatedBalance: 1340000,
    createdAt: nowIso,
    updatedAt: nowIso,
    users: [{ id: "demo-u-3", isCredentialsChanged: true }],
  },
  {
    id: "demo-sup-4",
    name: "Boluku Jajanan Pagi",
    ownerName: "Pak Andi (Demo)",
    bankName: "CASH",
    accountNumber: null,
    balance: 960000,
    validatedBalance: 620000,
    createdAt: nowIso,
    updatedAt: nowIso,
    users: [{ id: "demo-u-4", isCredentialsChanged: false }],
  },
  {
    id: "demo-sup-5",
    name: "Klepon & Putu Jaya",
    ownerName: "Ibu Rina (Demo)",
    bankName: "BNI",
    accountNumber: "0005-0000-0005",
    balance: 780000,
    validatedBalance: 780000,
    createdAt: nowIso,
    updatedAt: nowIso,
    users: [{ id: "demo-u-5", isCredentialsChanged: true }],
  },
];

export const DEMO_CASHIERS: DemoCashier[] = [
  { id: "demo-cash-1", name: "Kasir Pagi 1 (Demo)", code: "KSR-01", createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-cash-2", name: "Kasir Pagi 2 (Demo)", code: "KSR-02", createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-cash-3", name: "Kasir Cadangan (Demo)", code: "KSR-03", createdAt: nowIso, updatedAt: nowIso },
];

export const DEMO_PRODUCTS: DemoProduct[] = [
  { id: "demo-prod-1", name: "RISOL MAYO SPESIAL", code: "DM-001", supplierId: "demo-sup-1", supplier: { id: "demo-sup-1", name: "UMKM Kue Subuh Nusantara" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-2", name: "PASTEL AYAM SAYUR", code: "DM-002", supplierId: "demo-sup-1", supplier: { id: "demo-sup-1", name: "UMKM Kue Subuh Nusantara" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-3", name: "KUE LAPIS LEGIT", code: "DM-003", supplierId: "demo-sup-1", supplier: { id: "demo-sup-1", name: "UMKM Kue Subuh Nusantara" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-4", name: "KLEPON KETAN GULA", code: "DM-004", supplierId: "demo-sup-1", supplier: { id: "demo-sup-1", name: "UMKM Kue Subuh Nusantara" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-5", name: "RISOL RAGOUT", code: "DM-005", supplierId: "demo-sup-2", supplier: { id: "demo-sup-2", name: "Dapur Risol Berkah" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-6", name: "MARTABAK MINI", code: "DM-006", supplierId: "demo-sup-2", supplier: { id: "demo-sup-2", name: "Dapur Risol Berkah" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-7", name: "TAHU ISI PEDAS", code: "DM-007", supplierId: "demo-sup-2", supplier: { id: "demo-sup-2", name: "Dapur Risol Berkah" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-8", name: "ONDE-ONDE WIJEN", code: "DM-008", supplierId: "demo-sup-3", supplier: { id: "demo-sup-3", name: "Snack Tradisional Melati" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-9", name: "NAGASARI PISANG", code: "DM-009", supplierId: "demo-sup-3", supplier: { id: "demo-sup-3", name: "Snack Tradisional Melati" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-10", name: "BOLU KUKUS MEKAR", code: "DM-010", supplierId: "demo-sup-4", supplier: { id: "demo-sup-4", name: "Boluku Jajanan Pagi" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-11", name: "DONAT KENTANG", code: "DM-011", supplierId: "demo-sup-4", supplier: { id: "demo-sup-4", name: "Boluku Jajanan Pagi" }, createdAt: nowIso, updatedAt: nowIso },
  { id: "demo-prod-12", name: "PUTU AYU PANDAN", code: "DM-012", supplierId: "demo-sup-5", supplier: { id: "demo-sup-5", name: "Klepon & Putu Jaya" }, createdAt: nowIso, updatedAt: nowIso },
];

function buildAllDemoReports(): DemoReport[] {
  const today = new Date();
  const templates = [
    { daysAgo: 0, suffix: "001", supplierIdx: 0, revenue: 650000, barcode: 10000, sc: 5000, kuk: 5000, tab: 20000, validated: false, items: [{ name: "RISOL MAYO SPESIAL", qtyBeli: 60, qtyJual: 54, retureJual: 6 }, { name: "PASTEL AYAM SAYUR", qtyBeli: 40, qtyJual: 35, retureJual: 5 }] },
    { daysAgo: 0, suffix: "001", supplierIdx: 1, revenue: 520000, barcode: 8000, sc: 0, kuk: 5000, tab: 15000, validated: false, items: [{ name: "RISOL RAGOUT", qtyBeli: 50, qtyJual: 46, retureJual: 4 }] },
    { daysAgo: 0, suffix: "001", supplierIdx: 3, revenue: 390000, barcode: 5000, sc: 5000, kuk: 0, tab: 10000, validated: false, items: [{ name: "BOLU KUKUS MEKAR", qtyBeli: 45, qtyJual: 39, retureJual: 6 }] },
    { daysAgo: 1, suffix: "001", supplierIdx: 0, revenue: 720000, barcode: 12000, sc: 5000, kuk: 5000, tab: 20000, validated: true, items: [{ name: "KUE LAPIS LEGIT", qtyBeli: 30, qtyJual: 28, retureJual: 2 }, { name: "KLEPON KETAN GULA", qtyBeli: 50, qtyJual: 48, retureJual: 2 }] },
    { daysAgo: 1, suffix: "001", supplierIdx: 2, revenue: 480000, barcode: 6000, sc: 5000, kuk: 0, tab: 15000, validated: true, items: [{ name: "ONDE-ONDE WIJEN", qtyBeli: 60, qtyJual: 55, retureJual: 5 }, { name: "NAGASARI PISANG", qtyBeli: 40, qtyJual: 36, retureJual: 4 }] },
    { daysAgo: 1, suffix: "001", supplierIdx: 4, revenue: 410000, barcode: 6000, sc: 0, kuk: 5000, tab: 10000, validated: true, items: [{ name: "PUTU AYU PANDAN", qtyBeli: 55, qtyJual: 50, retureJual: 5 }] },
    { daysAgo: 2, suffix: "001", supplierIdx: 0, revenue: 610000, barcode: 10000, sc: 5000, kuk: 0, tab: 20000, validated: true, items: [{ name: "RISOL MAYO SPESIAL", qtyBeli: 55, qtyJual: 50, retureJual: 5 }] },
    { daysAgo: 2, suffix: "001", supplierIdx: 1, revenue: 460000, barcode: 7000, sc: 5000, kuk: 5000, tab: 10000, validated: true, items: [{ name: "MARTABAK MINI", qtyBeli: 40, qtyJual: 37, retureJual: 3 }, { name: "TAHU ISI PEDAS", qtyBeli: 40, qtyJual: 36, retureJual: 4 }] },
    { daysAgo: 4, suffix: "001", supplierIdx: 0, revenue: 590000, barcode: 9000, sc: 0, kuk: 5000, tab: 15000, validated: true, items: [{ name: "PASTEL AYAM SAYUR", qtyBeli: 50, qtyJual: 47, retureJual: 3 }] },
    { daysAgo: 4, suffix: "001", supplierIdx: 2, revenue: 430000, barcode: 6000, sc: 5000, kuk: 0, tab: 10000, validated: true, items: [{ name: "ONDE-ONDE WIJEN", qtyBeli: 50, qtyJual: 45, retureJual: 5 }] },
    { daysAgo: 6, suffix: "001", supplierIdx: 3, revenue: 370000, barcode: 5000, sc: 0, kuk: 5000, tab: 10000, validated: true, items: [{ name: "DONAT KENTANG", qtyBeli: 45, qtyJual: 40, retureJual: 5 }] },
    { daysAgo: 12, suffix: "001", supplierIdx: 0, revenue: 680000, barcode: 10000, sc: 5000, kuk: 5000, tab: 20000, validated: true, items: [{ name: "RISOL MAYO SPESIAL", qtyBeli: 65, qtyJual: 60, retureJual: 5 }] },
    { daysAgo: 12, suffix: "001", supplierIdx: 1, revenue: 510000, barcode: 8000, sc: 5000, kuk: 0, tab: 15000, validated: true, items: [{ name: "RISOL RAGOUT", qtyBeli: 50, qtyJual: 45, retureJual: 5 }] },
    { daysAgo: 20, suffix: "001", supplierIdx: 4, revenue: 395000, barcode: 5000, sc: 0, kuk: 5000, tab: 10000, validated: true, items: [{ name: "PUTU AYU PANDAN", qtyBeli: 50, qtyJual: 45, retureJual: 5 }] },
    { daysAgo: 35, suffix: "001", supplierIdx: 0, revenue: 640000, barcode: 10000, sc: 5000, kuk: 5000, tab: 20000, validated: true, items: [{ name: "KUE LAPIS LEGIT", qtyBeli: 30, qtyJual: 27, retureJual: 3 }] },
  ];

  return templates.map((t, idx) => {
    const d = subDays(today, t.daysAgo);
    d.setHours(8, 30, 0, 0);
    const iso = d.toISOString();
    const supplier = DEMO_SUPPLIERS[t.supplierIdx];
    const cost = Math.round(t.revenue * 0.8);
    const profit20 = t.revenue - cost;
    const profit80 = cost - (t.barcode + t.sc + t.kuk + t.tab);
    const noteDatePrefix = format(d, "ddMMyyyy");
    const shortPrefix = format(d, "ddMMyy");
    const hasDeduction = t.sc > 0 || t.kuk > 0;

    return {
      id: `demo-rep-${idx + 1}`,
      date: iso,
      supplierId: supplier.id,
      revenue: t.revenue,
      profit80,
      profit20,
      barcode: t.barcode,
      cost,
      kukuluban: t.kuk,
      serviceCharge: t.sc,
      tabungan: t.tab,
      noteNumber: `${noteDatePrefix}${t.suffix}`,
      notes: "Data simulasi mode demo",
      items: t.items,
      deductionDate: hasDeduction ? iso : null,
      deductionNoteNumber: hasDeduction ? `POT-${shortPrefix}01` : null,
      savingsDate: t.tab > 0 ? iso : null,
      savingsNoteNumber: t.tab > 0 ? `TAB-${shortPrefix}01` : null,
      isValidated: t.validated,
      createdAt: iso,
      updatedAt: iso,
      supplier,
    };
  });
}

export function getDemoReportsResponse(params: {
  supplierId?: string | null;
  noteNumber?: string | null;
  deductionNoteNumber?: string | null;
  savingsNoteNumber?: string | null;
  date?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  page?: number;
  limit?: number;
  isSupplierRole?: boolean;
}) {
  let list = buildAllDemoReports();

  const effectiveSupplierId = params.isSupplierRole ? DEMO_SUPPLIER_ID : params.supplierId;
  const effectiveDate = params.isSupplierRole ? null : params.date;

  if (effectiveSupplierId) {
    list = list.filter((r) => r.supplierId === effectiveSupplierId);
  }
  if (params.noteNumber) {
    list = list.filter((r) => r.noteNumber === params.noteNumber);
  }
  if (params.deductionNoteNumber) {
    list = list.filter((r) => r.deductionNoteNumber === params.deductionNoteNumber);
  }
  if (params.savingsNoteNumber) {
    list = list.filter((r) => r.savingsNoteNumber === params.savingsNoteNumber);
  }

  if (effectiveDate || (params.startDate && params.endDate)) {
    const start = new Date(params.startDate || effectiveDate!);
    start.setHours(0, 0, 0, 0);
    const end = new Date(params.endDate || effectiveDate!);
    end.setHours(23, 59, 59, 999);
    list = list.filter((r) => {
      const rd = new Date(r.date);
      return rd >= start && rd <= end;
    });
  }

  const page = params.page || 1;
  const limit = params.limit || 1000;
  const total = list.length;
  const skip = (page - 1) * limit;
  const paginated = list.slice(skip, skip + limit);

  return {
    reports: paginated,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export function getDemoStatsResponse(params: {
  isSupplier: boolean;
  period: string;
  startParam?: string | null;
  endParam?: string | null;
  role?: string | null;
}) {
  const allReports = buildAllDemoReports().filter((r) =>
    params.isSupplier ? r.supplierId === DEMO_SUPPLIER_ID : true
  );

  const referenceDate = allReports[0] ? new Date(allReports[0].date) : new Date();
  let startDate: Date;
  let endDate = new Date(referenceDate);
  if (params.period !== "custom") {
    endDate.setHours(23, 59, 59, 999);
  }

  if (params.period === "day") {
    startDate = subDays(referenceDate, 6);
    startDate.setHours(0, 0, 0, 0);
  } else if (params.period === "week") {
    startDate = startOfWeek(subWeeks(referenceDate, 3), { weekStartsOn: 1 });
  } else if (params.period === "custom" && params.startParam && params.endParam) {
    startDate = new Date(params.startParam);
    startDate.setHours(0, 0, 0, 0);
    endDate = new Date(params.endParam);
    endDate.setHours(23, 59, 59, 999);
  } else {
    startDate = startOfYear(referenceDate);
  }

  let cardStartDate = startDate;
  let cardEndDate = endDate;
  if (params.period === "day") {
    cardStartDate = new Date(referenceDate);
    cardStartDate.setHours(0, 0, 0, 0);
    cardEndDate = new Date(referenceDate);
    cardEndDate.setHours(23, 59, 59, 999);
  }

  const cardReports = allReports.filter((r) => {
    const d = new Date(r.date);
    return d >= cardStartDate && d <= cardEndDate;
  });

  const periodReports = allReports.filter((r) => {
    const d = new Date(r.date);
    return d >= startDate && d <= endDate;
  });

  const totalRevenue = cardReports.reduce((s, r) => s + r.revenue, 0);
  const totalProfit20 = cardReports.reduce((s, r) => s + r.profit20, 0);
  const totalProfit80 = cardReports.reduce((s, r) => s + r.profit80, 0);
  const totalSavings = cardReports.reduce((s, r) => s + r.tabungan, 0);

  const totalSuppliers = params.isSupplier ? 0 : DEMO_SUPPLIERS.length;
  const totalCashiers = params.isSupplier ? 0 : DEMO_CASHIERS.length;
  const totalTransactions = params.isSupplier
    ? new Set(cardReports.map((r) => r.noteNumber || r.id)).size
    : 0;

  let topSuppliers: Array<{ id: string; name: string; totalRevenue: number; transactionCount: number }> = [];
  if (!params.isSupplier) {
    const groupMap = new Map<string, { revenue: number; notes: Set<string> }>();
    for (const r of periodReports) {
      const entry = groupMap.get(r.supplierId) || { revenue: 0, notes: new Set<string>() };
      entry.revenue += r.revenue;
      entry.notes.add(r.noteNumber || r.id);
      groupMap.set(r.supplierId, entry);
    }
    topSuppliers = Array.from(groupMap.entries())
      .map(([id, data]) => ({
        id,
        name: DEMO_SUPPLIERS.find((s) => s.id === id)?.name || "UMKM Demo",
        totalRevenue: data.revenue,
        transactionCount: data.notes.size,
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);
  }

  const revenueTrend: Array<{ name: string; total: number }> = [];
  if (params.period === "day" || (params.period === "custom" && differenceInDays(endDate, startDate) <= 31)) {
    const bucketMap = new Map<string, number>();
    let curr = new Date(startDate);
    while (curr <= endDate) {
      bucketMap.set(format(curr, "yyyy-MM-dd"), 0);
      curr = new Date(curr.getTime() + 24 * 60 * 60 * 1000);
    }
    for (const r of periodReports) {
      const key = format(new Date(r.date), "yyyy-MM-dd");
      if (bucketMap.has(key)) {
        bucketMap.set(key, (bucketMap.get(key) || 0) + (params.isSupplier ? r.profit80 : r.revenue));
      }
    }
    for (const [dateStr, total] of bucketMap.entries()) {
      revenueTrend.push({ name: format(new Date(dateStr), "dd MMM", { locale: localeId }), total });
    }
  } else if (params.period === "week") {
    const weeksMap = new Map<string, number>();
    let curr = new Date(startDate);
    while (curr <= endDate) {
      weeksMap.set(`Mg ${format(curr, "w", { locale: localeId })}`, 0);
      curr = new Date(curr.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
    for (const r of periodReports) {
      const key = `Mg ${format(new Date(r.date), "w", { locale: localeId })}`;
      if (weeksMap.has(key)) {
        weeksMap.set(key, (weeksMap.get(key) || 0) + (params.isSupplier ? r.profit80 : r.revenue));
      }
    }
    for (const [name, total] of weeksMap.entries()) {
      revenueTrend.push({ name, total });
    }
  } else {
    const monthsMap = new Map<string, number>();
    let curr = new Date(startDate);
    while (curr <= endDate) {
      monthsMap.set(format(curr, "MMM", { locale: localeId }), 0);
      curr = new Date(curr.getFullYear(), curr.getMonth() + 1, curr.getDate());
    }
    for (const r of periodReports) {
      const key = format(new Date(r.date), "MMM", { locale: localeId });
      if (monthsMap.has(key)) {
        monthsMap.set(key, (monthsMap.get(key) || 0) + (params.isSupplier ? r.profit80 : r.revenue));
      }
    }
    for (const [name, total] of monthsMap.entries()) {
      revenueTrend.push({ name, total });
    }
  }

  const demoSupplier = DEMO_SUPPLIERS.find((s) => s.id === DEMO_SUPPLIER_ID);

  return {
    totalRevenue,
    totalProfit20,
    totalProfit80,
    totalSavings,
    currentBalance: params.isSupplier ? (demoSupplier?.validatedBalance || 0) : 0,
    totalSuppliers,
    totalCashiers,
    totalTransactions,
    revenueTrend,
    topSuppliers,
    revenueGrowth: 12.4,
    profit20Growth: 10.8,
    profit80Growth: 11.5,
    role: params.role,
  };
}

export function getDemoDeductionsResponse(isSupplier: boolean) {
  const reports = buildAllDemoReports().filter((r) => {
    const matchesSupplier = isSupplier ? r.supplierId === DEMO_SUPPLIER_ID : true;
    const hasDed = r.serviceCharge > 0 || r.kukuluban > 0 || r.tabungan > 0 || Boolean(r.deductionNoteNumber);
    return matchesSupplier && hasDed;
  });

  return { reports };
}

export function getDemoDeductionsSummaryResponse(params: {
  isSupplier: boolean;
  querySupplierId?: string | null;
  startDateParam?: string | null;
  endDateParam?: string | null;
}) {
  let reports = buildAllDemoReports();

  if (params.startDateParam && params.endDateParam) {
    const start = new Date(params.startDateParam);
    start.setHours(0, 0, 0, 0);
    const end = new Date(params.endDateParam);
    end.setHours(23, 59, 59, 999);
    reports = reports.filter((r) => {
      const d = new Date(r.date);
      return d >= start && d <= end;
    });
  }

  const targetSupplierId = params.isSupplier ? DEMO_SUPPLIER_ID : params.querySupplierId;

  if (targetSupplierId) {
    const supplierInfo = DEMO_SUPPLIERS.find((s) => s.id === targetSupplierId) || null;
    const filtered = reports.filter((r) => r.supplierId === targetSupplierId);
    const totalBarcode = filtered.reduce((s, r) => s + r.barcode, 0);
    const totalServiceCharge = filtered.reduce((s, r) => s + r.serviceCharge, 0);
    const totalKukuluban = filtered.reduce((s, r) => s + r.kukuluban, 0);
    const history = filtered
      .filter((r) => r.barcode > 0 || r.serviceCharge > 0 || r.kukuluban > 0)
      .map((r) => ({
        id: r.id,
        date: r.date,
        barcode: r.barcode,
        serviceCharge: r.serviceCharge,
        kukuluban: r.kukuluban,
        noteNumber: r.noteNumber,
        revenue: r.revenue,
        profit80: r.profit80,
      }));

    return {
      supplier: supplierInfo ? { id: supplierInfo.id, name: supplierInfo.name, ownerName: supplierInfo.ownerName } : null,
      totalBarcode,
      totalServiceCharge,
      totalKukuluban,
      totalDeduction: totalBarcode + totalServiceCharge + totalKukuluban,
      history,
    };
  }

  const bySupplier = new Map<string, { bc: number; sc: number; kuk: number }>();
  for (const r of reports) {
    if (r.barcode <= 0 && r.serviceCharge <= 0 && r.kukuluban <= 0) continue;
    const cur = bySupplier.get(r.supplierId) || { bc: 0, sc: 0, kuk: 0 };
    cur.bc += r.barcode;
    cur.sc += r.serviceCharge;
    cur.kuk += r.kukuluban;
    bySupplier.set(r.supplierId, cur);
  }

  return Array.from(bySupplier.entries())
    .map(([id, sums]) => {
      const sup = DEMO_SUPPLIERS.find((s) => s.id === id);
      return {
        id,
        name: sup?.name || "UMKM Demo",
        ownerName: sup?.ownerName || "-",
        totalBarcode: sums.bc,
        totalServiceCharge: sums.sc,
        totalKukuluban: sums.kuk,
        totalDeduction: sums.bc + sums.sc + sums.kuk,
      };
    })
    .sort((a, b) => b.totalDeduction - a.totalDeduction);
}

export function getDemoSavingsResponse(params: {
  isSupplier: boolean;
  querySupplierId?: string | null;
  startDateParam?: string | null;
  endDateParam?: string | null;
}) {
  let reports = buildAllDemoReports();

  if (params.startDateParam && params.endDateParam) {
    const start = new Date(params.startDateParam);
    start.setHours(0, 0, 0, 0);
    const end = new Date(params.endDateParam);
    end.setHours(23, 59, 59, 999);
    reports = reports.filter((r) => {
      const d = new Date(r.date);
      return d >= start && d <= end;
    });
  }

  const targetSupplierId = params.isSupplier ? DEMO_SUPPLIER_ID : params.querySupplierId;

  if (targetSupplierId) {
    const supplierInfo = DEMO_SUPPLIERS.find((s) => s.id === targetSupplierId) || null;
    const filtered = reports.filter((r) => r.supplierId === targetSupplierId);
    const total = filtered.reduce((s, r) => s + r.tabungan, 0);
    const history = filtered
      .filter((r) => r.tabungan > 0)
      .map((r) => ({
        id: r.id,
        date: r.date,
        tabungan: r.tabungan,
        noteNumber: r.noteNumber,
        revenue: r.revenue,
        profit80: r.profit80,
      }));

    return {
      supplier: supplierInfo ? { id: supplierInfo.id, name: supplierInfo.name, ownerName: supplierInfo.ownerName } : null,
      total,
      history,
    };
  }

  const bySupplier = new Map<string, number>();
  for (const r of reports) {
    if (r.tabungan <= 0) continue;
    bySupplier.set(r.supplierId, (bySupplier.get(r.supplierId) || 0) + r.tabungan);
  }

  return Array.from(bySupplier.entries())
    .map(([id, totalSavings]) => {
      const sup = DEMO_SUPPLIERS.find((s) => s.id === id);
      return {
        id,
        name: sup?.name || "UMKM Demo",
        ownerName: sup?.ownerName || "-",
        totalSavings,
      };
    })
    .sort((a, b) => b.totalSavings - a.totalSavings);
}

export function getDemoPayoutsResponse(isSupplier: boolean, querySupplierId?: string | null) {
  const today = new Date();
  const list = [
    {
      id: "demo-pay-1",
      amount: 1250000,
      date: subDays(today, 2).toISOString(),
      notes: "Transfer pencairan mingguan (Simulasi Demo)",
      supplierId: "demo-sup-1",
      supplier: DEMO_SUPPLIERS[0],
    },
    {
      id: "demo-pay-2",
      amount: 950000,
      date: subDays(today, 5).toISOString(),
      notes: "Transfer pencairan mingguan (Simulasi Demo)",
      supplierId: "demo-sup-2",
      supplier: DEMO_SUPPLIERS[1],
    },
    {
      id: "demo-pay-3",
      amount: 780000,
      date: subDays(today, 7).toISOString(),
      notes: "Transfer pencairan mingguan (Simulasi Demo)",
      supplierId: "demo-sup-1",
      supplier: DEMO_SUPPLIERS[0],
    },
  ];

  const targetId = isSupplier ? DEMO_SUPPLIER_ID : querySupplierId;
  return targetId ? list.filter((p) => p.supplierId === targetId) : list;
}

export function getDemoPrintQueueResponse(status: string, isSupplier: boolean) {
  const now = new Date().toISOString();
  const items = [
    {
      id: "demo-pq-1",
      supplierId: "demo-sup-1",
      name: "RISOL MAYO SPESIAL",
      code: "DM-001",
      qty: 25,
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
      supplier: { name: "UMKM Kue Subuh Nusantara" },
    },
    {
      id: "demo-pq-2",
      supplierId: "demo-sup-1",
      name: "PASTEL AYAM SAYUR",
      code: "DM-002",
      qty: 20,
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
      supplier: { name: "UMKM Kue Subuh Nusantara" },
    },
    {
      id: "demo-pq-3",
      supplierId: "demo-sup-2",
      name: "RISOL RAGOUT",
      code: "DM-005",
      qty: 30,
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
      supplier: { name: "Dapur Risol Berkah" },
    },
  ];

  return items.filter((item) => {
    if (status !== "ALL" && item.status !== status) return false;
    if (isSupplier && item.supplierId !== DEMO_SUPPLIER_ID) return false;
    return true;
  });
}

export function getDemoPrintHistoryResponse(isSupplier: boolean) {
  const yesterday = subDays(new Date(), 1).toISOString();
  const history = [
    {
      id: "demo-ph-1",
      supplierId: "demo-sup-1",
      supplier: { name: "UMKM Kue Subuh Nusantara" },
      itemCount: 2,
      totalQty: 45,
      items: [
        { name: "RISOL MAYO SPESIAL", code: "DM-001", qty: 25 },
        { name: "KUE LAPIS LEGIT", code: "DM-003", qty: 20 },
      ],
      completedAt: yesterday,
      createdAt: yesterday,
      status: "DONE",
    },
    {
      id: "demo-ph-2",
      supplierId: "demo-sup-2",
      supplier: { name: "Dapur Risol Berkah" },
      itemCount: 1,
      totalQty: 30,
      items: [{ name: "MARTABAK MINI", code: "DM-006", qty: 30 }],
      completedAt: yesterday,
      createdAt: yesterday,
      status: "DONE",
    },
  ];

  if (!isSupplier) return history;

  const pendingSession = {
    id: "pending-demo-pq-1",
    supplierId: "demo-sup-1",
    supplier: { name: "UMKM Kue Subuh Nusantara" },
    itemCount: 2,
    totalQty: 45,
    items: [
      { name: "RISOL MAYO SPESIAL", code: "DM-001", qty: 25 },
      { name: "PASTEL AYAM SAYUR", code: "DM-002", qty: 20 },
    ],
    completedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    status: "PENDING",
  };

  return [pendingSession, ...history.filter((h) => h.supplierId === DEMO_SUPPLIER_ID)];
}
