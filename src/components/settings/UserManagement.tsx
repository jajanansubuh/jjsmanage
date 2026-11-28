"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Shield,
  User as UserIcon,
  Store,
  Loader2,
  Search,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Copy
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  username: string;
  plainPassword?: string | null;
  name: string | null;
  role: string;
  supplierId: string | null;
  supplier?: { name: string } | null;
  permissions?: string[] | any;
  createdAt: string;
}

interface Supplier {
  id: string;
  name: string;
}

const MENU_ITEMS = [
  { name: "Dashboard", href: "/" },
  { name: "Data Master", href: "/master" },
  { name: "Transaksi", href: "/transactions" },
  { name: "Setor / Saldo", href: "/deposits" },
  { name: "Tabungan", href: "/savings" },
  { name: "Produk", href: "/produk" },
  { name: "Potongan", href: "/potongan" },
  { name: "Arsip", href: "/reports" },
  { name: "Riwayat", href: "/payouts" },
  { name: "Cetak", href: "/cetak" },
  { name: "Panduan", href: "/panduan" },
  { name: "Pengaturan", href: "/settings" },
];

const SUPPLIER_DEFAULT_PERMISSIONS = [
  "/deposits",
  "/savings",
  "/produk",
  "/potongan",
  "/payouts",
  "/cetak",
  "/panduan",
  "/settings",
];

export default function UserManagement() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [visiblePasswords, setVisiblePasswords] = useState<{ [userId: string]: boolean }>({});
  const [showDialogPassword, setShowDialogPassword] = useState(false);
  const itemsPerPage = 10;

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    role: "ADMIN",
    supplierId: "",
    permissions: [] as string[]
  });

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      toast.error("Gagal memuat daftar user");
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await fetch("/api/suppliers");
      if (res.ok) {
        const data = await res.json();
        setSuppliers(data);
      }
    } catch (error) {
      console.error("Failed to fetch suppliers");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchSuppliers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setShowDialogPassword(false);
    setFormData({
      username: "",
      password: "",
      name: "",
      role: "ADMIN",
      supplierId: "",
      permissions: MENU_ITEMS.map(item => item.href)
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setShowDialogPassword(false);

    let userPerms: string[] = [];
    try {
      userPerms = Array.isArray(user.permissions) ? user.permissions : JSON.parse(user.permissions || "[]");
    } catch {
      userPerms = [];
    }

    let initialPermissions: string[] = [];
    if (user.role === "SUPPLIER") {
      const hasNonSupplierPerms = userPerms.some(p => !SUPPLIER_DEFAULT_PERMISSIONS.includes(p));
      if (userPerms.length === 0 || hasNonSupplierPerms) {
        initialPermissions = [...SUPPLIER_DEFAULT_PERMISSIONS];
      } else {
        initialPermissions = [...userPerms];
      }
      if (!initialPermissions.includes("/panduan")) {
        initialPermissions.push("/panduan");
      }
    } else if (userPerms.length > 0) {
      initialPermissions = userPerms;
    } else if (user.role === "CASHIER") {
      initialPermissions = MENU_ITEMS.filter(item => !["/master", "/payouts", "/settings"].includes(item.href)).map(item => item.href);
    } else if (user.role === "DEMOAKUN") {
      initialPermissions = user.supplierId ? [...SUPPLIER_DEFAULT_PERMISSIONS] : MENU_ITEMS.map(item => item.href);
    } else {
      initialPermissions = MENU_ITEMS.map(item => item.href);
    }

    setFormData({
      username: user.username,
      password: "",
      name: user.name || "",
      role: user.role,
      supplierId: user.supplierId || "",
      permissions: initialPermissions
    });
    setIsDialogOpen(true);
  };

  const togglePermission = (href: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(href)
        ? prev.permissions.filter(p => p !== href)
        : [...prev.permissions, href]
    }));
  };

  const toggleSelectAll = () => {
    const targetHrefs = formData.role === "SUPPLIER"
      ? SUPPLIER_DEFAULT_PERMISSIONS
      : MENU_ITEMS.map(item => item.href);
    const isAllSelected = targetHrefs.every(h => formData.permissions.includes(h));
    setFormData(prev => ({
      ...prev,
      permissions: isAllSelected ? [] : targetHrefs
    }));
  };

  const handleSave = async () => {
    if (!formData.username || (!editingUser && !formData.password)) {
      toast.error("Username dan password wajib diisi");
      return;
    }

    try {
      setIsSaving(true);
      const url = editingUser ? `/api/users/${editingUser.id}` : "/api/users";
      const method = editingUser ? "PUT" : "POST";

      const payload = {
        ...formData,
        permissions:
          formData.role === "SUPPLIER" && formData.permissions.length > 0 && !formData.permissions.includes("/panduan")
            ? [...formData.permissions, "/panduan"]
            : formData.permissions,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editingUser ? "User berhasil diperbarui" : "User berhasil ditambahkan");
        setIsDialogOpen(false);
        fetchUsers();
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Terjadi kesalahan");
      }
    } catch (error) {
      toast.error("Gagal menyimpan data");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus user ini?")) return;

    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("User berhasil dihapus");
        fetchUsers();
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Gagal menghapus user");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan");
    }
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(search.toLowerCase()) ||
    (user.name?.toLowerCase() || "").includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            <Shield className="w-3 h-3" />
            ADMIN
          </div>
        );
      case "CASHIER":
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            <UserIcon className="w-3 h-3" />
            KASIR
          </div>
        );
      case "SUPPLIER":
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 text-[10px] font-black border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
            <Store className="w-3 h-3" />
            SUPLIER
          </div>
        );
      case "DEMOAKUN":
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 dark:text-amber-400 text-[10px] font-black border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            <Eye className="w-3 h-3" />
            DEMO AKUN
          </div>
        );
      default:
        return <span className="px-2.5 py-1 rounded-full bg-slate-500/10 text-slate-400 text-[10px] font-black border border-slate-500/20">{role}</span>;
    }
  };

  return (
    <Card className="border-border bg-card shadow-sm rounded-2xl sm:rounded-[2.5rem] overflow-hidden">
      <CardHeader className="border-b border-border bg-muted/30 p-4 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1 min-w-0">
          <CardTitle className="flex items-center text-base sm:text-2xl font-black text-foreground tracking-tight">
            <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mr-2.5 sm:mr-4 shrink-0">
              <Users className="w-4 h-4 sm:w-6 sm:h-6 text-emerald-500 dark:text-emerald-400" />
            </div>
            <span className="truncate">Manajemen User & Role</span>
          </CardTitle>
          <CardDescription className="text-muted-foreground font-medium ml-[38px] sm:ml-14 text-xs sm:text-sm">Kelola akses pengguna dan hak akses.</CardDescription>
        </div>
        <Button
          onClick={handleOpenAdd}
          className="h-10 sm:h-12 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl gap-2 font-black uppercase tracking-widest text-[10px] sm:text-xs px-4 sm:px-6 shadow-lg shadow-emerald-600/20 transition-all active:scale-95 w-full sm:w-auto cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Tambah User
        </Button>
      </CardHeader>
      <CardContent className="p-4 sm:p-8 space-y-5 sm:space-y-8">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <Input
            placeholder="Cari username..."
            className="pl-11 sm:pl-12 h-11 sm:h-14 bg-card border border-border text-foreground text-sm sm:text-lg font-medium rounded-2xl focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            <p className="text-muted-foreground font-medium animate-pulse">Memuat database user...</p>
          </div>
        ) : paginatedUsers.length === 0 ? (
          <div className="text-center py-12 sm:py-24 border-2 border-dashed border-border rounded-2xl sm:rounded-[2.5rem] bg-muted/20">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <Users className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Tidak ada user ditemukan</h3>
            <p className="text-muted-foreground max-w-xs mx-auto">Coba gunakan kata kunci pencarian lain atau tambahkan user baru.</p>
          </div>
        ) : (
          <>
            {/* Mobile Card Layout */}
            <div className="sm:hidden space-y-3">
              {paginatedUsers.map((user) => (
                <div key={user.id} className="p-4 rounded-2xl bg-card border border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-linear-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center text-emerald-500 dark:text-emerald-400 shrink-0">
                        <UserIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black text-foreground truncate">{user.username}</p>
                        <p className="text-[11px] text-muted-foreground font-medium">{user.name || "-"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg" onClick={() => handleOpenEdit(user)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded-lg" onClick={() => handleDelete(user.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {getRoleBadge(user.role)}
                    {user.role === "SUPPLIER" && (
                      <div className="flex items-center gap-1.5 text-foreground font-medium bg-muted px-2.5 py-1 rounded-lg border border-border text-[11px]">
                        <Store className="w-3 h-3 text-purple-500 dark:text-purple-400" />
                        {user.supplier?.name || "Toko Umum"}
                      </div>
                    )}
                  </div>
                  {user.plainPassword && (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border text-xs">
                      <span className="text-[11px] text-muted-foreground font-medium">Password:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                          {visiblePasswords[user.id] ? user.plainPassword : "••••••••"}
                        </span>
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                          onClick={() => togglePasswordVisibility(user.id)}
                          title={visiblePasswords[user.id] ? "Sembunyikan" : "Tampilkan"}
                        >
                          {visiblePasswords[user.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                          onClick={() => {
                            navigator.clipboard.writeText(user.plainPassword || "");
                            toast.success("Password disalin!");
                          }}
                          title="Salin password"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden sm:block rounded-[2rem] border border-border overflow-hidden bg-card shadow-xs">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-muted-foreground font-black uppercase text-[10px] tracking-[0.2em] h-14 px-6">Identitas User</TableHead>
                      <TableHead className="text-muted-foreground font-black uppercase text-[10px] tracking-[0.2em] h-14 px-6">Hak Akses</TableHead>
                      <TableHead className="text-muted-foreground font-black uppercase text-[10px] tracking-[0.2em] h-14 px-6">Password</TableHead>
                      <TableHead className="text-muted-foreground font-black uppercase text-[10px] tracking-[0.2em] h-14 px-6">Nama UMKM</TableHead>
                      <TableHead className="text-muted-foreground font-black uppercase text-[10px] tracking-[0.2em] h-14 px-6 text-right">Tindakan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedUsers.map((user) => (
                      <TableRow key={user.id} className="border-border hover:bg-muted/40 transition-colors group">
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 flex items-center justify-center text-emerald-500 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                              <UserIcon className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-base font-black text-foreground leading-tight">{user.username}</p>
                              <p className="text-xs text-muted-foreground font-medium mt-0.5">{user.name || "-"}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">{getRoleBadge(user.role)}</TableCell>
                        <TableCell className="px-6 py-4">
                          {user.plainPassword ? (
                            <div className="flex items-center gap-1.5 bg-muted/40 border border-border rounded-xl px-2.5 py-1.5 w-fit">
                              <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                {visiblePasswords[user.id] ? user.plainPassword : "••••••••"}
                              </span>
                              <button
                                type="button"
                                onClick={() => togglePasswordVisibility(user.id)}
                                className="text-muted-foreground hover:text-foreground p-1 transition-colors cursor-pointer"
                                title={visiblePasswords[user.id] ? "Sembunyikan" : "Tampilkan password"}
                              >
                                {visiblePasswords[user.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(user.plainPassword || "");
                                  toast.success("Password disalin!");
                                }}
                                className="text-muted-foreground hover:text-foreground p-1 transition-colors cursor-pointer"
                                title="Salin password"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-muted-foreground font-medium italic">Belum tersimpan</span>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          {user.role === "SUPPLIER" ? (
                            <div className="flex items-center gap-2 text-foreground font-medium bg-muted px-3 py-1.5 rounded-xl border border-border w-fit">
                              <Store className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
                              <span className="text-xs">{user.supplier?.name || "Toko Umum"}</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground/40 font-black">— SISTEM UTAMA —</span>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent rounded-xl transition-all cursor-pointer" onClick={() => handleOpenEdit(user)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-10 w-10 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 border border-transparent rounded-xl transition-all cursor-pointer" onClick={() => handleDelete(user.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between p-6 border border-border rounded-[2rem] bg-muted/20">
                <p className="text-xs text-muted-foreground font-medium">
                  Halaman {currentPage} dari {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="h-10 w-10 border border-border rounded-xl text-foreground hover:text-foreground bg-card hover:bg-muted disabled:opacity-40 disabled:hover:bg-card transition-all flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="h-10 w-10 border border-border rounded-xl text-foreground hover:text-foreground bg-card hover:bg-muted disabled:opacity-40 disabled:hover:bg-card transition-all flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {/* Force a larger width and prevent squishing with min-width on desktop */}
        <DialogContent className="bg-card border-border text-foreground rounded-2xl sm:rounded-[2.5rem] p-0 overflow-hidden sm:max-w-[850px] w-[95vw] shadow-2xl flex flex-col max-h-[85vh] sm:max-h-[90vh]">
          {/* Header Section */}
          <div className="p-4 sm:p-8 border-b border-border bg-muted/20 shrink-0">
            <div className="flex items-center gap-3 sm:gap-5">
              <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-lg shadow-emerald-500/5 shrink-0">
                {editingUser ? <Pencil className="w-5 h-5 sm:w-7 sm:h-7 text-emerald-500 dark:text-emerald-400" /> : <UserPlus className="w-5 h-5 sm:w-7 sm:h-7 text-emerald-500 dark:text-emerald-400" />}
              </div>
              <div className="space-y-0.5 sm:space-y-1 min-w-0">
                <DialogTitle className="text-lg sm:text-2xl font-black tracking-tight text-foreground uppercase italic">
                  {editingUser ? "Edit Akses User" : "Tambah User Baru"}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground font-medium text-xs sm:text-sm">
                  {editingUser ? "Sesuaikan profil dan izin menu." : "Daftarkan pengguna baru."}
                </DialogDescription>
              </div>
            </div>
          </div>

          {/* Main Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-8 bg-card">
            <div className="flex flex-col lg:flex-row gap-6 sm:gap-10 items-start">

              {/* Left Side: Account Form (Fixed width on desktop) */}
              <div className="w-full lg:w-[340px] space-y-6 sm:space-y-8 shrink-0">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-4 bg-emerald-500 rounded-full" />
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">Identitas Login</h4>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2.5">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Username</Label>
                      <Input
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        placeholder="contoh: admin_toko"
                        className="h-12 bg-card border border-border text-foreground rounded-2xl focus:border-emerald-500/50 transition-all font-bold"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Password</Label>

                      {editingUser && (
                        <div className="p-3 rounded-2xl bg-muted/40 border border-border flex items-center justify-between">
                          <div className="space-y-0.5">
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Password Saat Ini</p>
                            <p className="text-sm font-mono font-black text-emerald-600 dark:text-emerald-400">
                              {showDialogPassword ? (editingUser.plainPassword || "Belum tersimpan") : (editingUser.plainPassword ? "••••••••••••" : "Belum tersimpan")}
                            </p>
                          </div>
                          {editingUser.plainPassword && (
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg cursor-pointer"
                                onClick={() => setShowDialogPassword(!showDialogPassword)}
                                title={showDialogPassword ? "Sembunyikan" : "Tampilkan password"}
                              >
                                {showDialogPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg cursor-pointer"
                                onClick={() => {
                                  navigator.clipboard.writeText(editingUser.plainPassword || "");
                                  toast.success("Password disalin ke clipboard!");
                                }}
                                title="Salin password"
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      <Input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder={editingUser ? "Ganti password baru (kosongkan jika tidak diubah)" : "Minimal 6 karakter"}
                        className="h-12 bg-card border border-border text-foreground rounded-2xl focus:border-emerald-500/50 transition-all"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Role / Jabatan</Label>
                      <Select
                        value={formData.role}
                        onValueChange={(val) => {
                          const newRole = val || "ADMIN";
                          setFormData(prev => ({
                            ...prev,
                            role: newRole,
                            supplierId: (newRole === "SUPPLIER" || newRole === "DEMOAKUN") ? prev.supplierId : "",
                            permissions: newRole === "SUPPLIER"
                              ? SUPPLIER_DEFAULT_PERMISSIONS
                              : (newRole === "CASHIER"
                                ? MENU_ITEMS.filter(item => !["/master", "/payouts", "/settings"].includes(item.href)).map(item => item.href)
                                : MENU_ITEMS.map(item => item.href)
                              )
                          }));
                        }}
                      >
                        <SelectTrigger className="h-12 bg-card border border-border text-foreground rounded-2xl focus:border-emerald-500/50">
                          <SelectValue placeholder="Pilih Role" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border text-foreground rounded-2xl shadow-2xl p-1.5 min-w-[200px]">
                          <SelectItem value="ADMIN" className="rounded-xl focus:bg-muted focus:text-foreground cursor-pointer py-3 transition-colors group">
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
                                <Shield className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-black tracking-tight">ADMIN</span>
                                <span className="text-[10px] text-muted-foreground font-medium tracking-normal">Akses Sistem Penuh</span>
                              </div>
                            </div>
                          </SelectItem>
                          <SelectItem value="CASHIER" className="rounded-xl focus:bg-muted focus:text-foreground cursor-pointer py-3 transition-colors group">
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
                                <UserIcon className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-black tracking-tight">KASIR</span>
                                <span className="text-[10px] text-muted-foreground font-medium tracking-normal">Input Transaksi & Nota</span>
                              </div>
                            </div>
                          </SelectItem>
                          <SelectItem value="SUPPLIER" className="rounded-xl focus:bg-muted focus:text-foreground cursor-pointer py-3 transition-colors group">
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 group-hover:bg-purple-500/20 transition-colors">
                                <Store className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-black tracking-tight">SUPLIER</span>
                                <span className="text-[10px] text-muted-foreground font-medium tracking-normal">Akses Laporan Penjualan</span>
                              </div>
                            </div>
                          </SelectItem>
                          <SelectItem value="DEMOAKUN" className="rounded-xl focus:bg-muted focus:text-foreground cursor-pointer py-3 transition-colors group">
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 group-hover:bg-amber-500/20 transition-colors">
                                <Eye className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-black tracking-tight">DEMO AKUN</span>
                                <span className="text-[10px] text-muted-foreground font-medium tracking-normal">Mode Demo (Hanya Lihat / Read-Only)</span>
                              </div>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {(formData.role === "SUPPLIER" || formData.role === "DEMOAKUN") && (
                      <div className="space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                          {formData.role === "DEMOAKUN" ? "Mode Tampilan / Afiliasi Suplier (Opsional)" : "Afiliasi Suplier"}
                        </Label>
                        <Select
                          value={formData.supplierId || "__ADMIN_DEMO__"}
                          onValueChange={(val) => setFormData({ ...formData, supplierId: val === "__ADMIN_DEMO__" ? "" : (val || "") })}
                        >
                          <SelectTrigger className="h-12 bg-card border border-border text-foreground rounded-2xl">
                            <SelectValue placeholder={formData.role === "DEMOAKUN" ? "Mode Demo Admin (Default)" : "Pilih Suplier"} />
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border text-foreground rounded-2xl">
                            {formData.role === "DEMOAKUN" && (
                              <SelectItem value="__ADMIN_DEMO__">Mode Demo Admin (Semua Data)</SelectItem>
                            )}
                            {suppliers.map(s => (
                              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Decorative Divider Line */}
              <div className="hidden lg:block w-px self-stretch bg-border" />

              {/* Right Side: Sidebar Permissions (Takes remaining space) */}
              <div className="flex-1 space-y-8 w-full min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-4 bg-purple-500 rounded-full" />
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-purple-600 dark:text-purple-400">Hak Akses Menu</h4>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleSelectAll}
                    className="h-8 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg px-3 transition-colors cursor-pointer"
                  >
                    {formData.role === "SUPPLIER"
                      ? (SUPPLIER_DEFAULT_PERMISSIONS.every(h => formData.permissions.includes(h)) ? "Batal Semua" : "Pilih Semua")
                      : (formData.permissions.length === MENU_ITEMS.length ? "Batal Semua" : "Pilih Semua")}
                  </Button>
                </div>

                {/* Grid for menu items - Responsive columns */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                  {MENU_ITEMS.map((item) => (
                    <button
                      key={item.href}
                      onClick={() => togglePermission(item.href)}
                      className={cn(
                        "flex items-center justify-between px-3 py-3 sm:px-4 sm:py-4 rounded-xl sm:rounded-2xl border transition-all duration-200 group text-left cursor-pointer",
                        formData.permissions.includes(item.href)
                          ? "bg-purple-500/10 border-purple-500/40 text-foreground shadow-xs"
                          : "bg-muted/30 border-border text-muted-foreground hover:border-border hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      <span className="text-[11px] sm:text-[13px] font-bold tracking-tight truncate pr-2">{item.name}</span>
                      <div className={cn(
                        "w-5 h-5 rounded-lg flex items-center justify-center transition-all duration-300 border shrink-0",
                        formData.permissions.includes(item.href)
                          ? "bg-purple-500 border-purple-400 text-white scale-100 shadow-sm"
                          : "bg-card border-border text-transparent scale-90 opacity-40 group-hover:opacity-100"
                      )}>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-4 sm:p-8 border-t border-border bg-muted/20 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-4 shrink-0">
            <Button
              variant="ghost"
              onClick={() => setIsDialogOpen(false)}
              className="h-10 sm:h-12 rounded-2xl text-muted-foreground hover:text-foreground hover:bg-muted font-bold uppercase tracking-widest text-[10px] px-6 sm:px-8 transition-all active:scale-95 cursor-pointer"
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="h-10 sm:h-12 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] px-8 sm:px-12 shadow-xl shadow-emerald-600/20 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Proses...</span>
                </div>
              ) : (editingUser ? "Simpan" : "Tambah User")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
