import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Trash2, MessageCircle, Copy, Check, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface SupplierAddFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

export function SupplierAddForm({ onSave, onCancel }: SupplierAddFormProps) {
  const [data, setData] = useState({ name: "", ownerName: "", phone: "", bankName: "", accountNumber: "" });

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="name" className="text-slate-300 font-bold ml-1">Nama UMKM</Label>
          <Input
            id="name"
            placeholder="Contoh: Abang"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="ownerName" className="text-slate-300 font-bold ml-1">Nama Pemilik</Label>
          <Input
            id="ownerName"
            placeholder="Contoh: Bpk. Ucup"
            value={data.ownerName}
            onChange={(e) => setData({ ...data, ownerName: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone" className="text-slate-300 font-bold ml-1">No. WhatsApp</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="Contoh: 081234567890"
            value={data.phone}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="bankName" className="text-slate-300 font-bold ml-1">Nama Bank</Label>
          <Input
            id="bankName"
            placeholder="Contoh: BCA, Mandiri, dll"
            value={data.bankName}
            onChange={(e) => setData({ ...data, bankName: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="accountNumber" className="text-slate-300 font-bold ml-1">No Rekening</Label>
          <Input
            id="accountNumber"
            placeholder="Contoh: 1234567890"
            value={data.accountNumber}
            onChange={(e) => setData({ ...data, accountNumber: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
      </div>
      <DialogFooter className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-white/10">
        <Button variant="ghost" onClick={onCancel} className="h-12 w-full sm:w-auto rounded-xl text-slate-400 hover:text-white hover:bg-white/5 font-bold">Batal</Button>
        <Button onClick={() => onSave(data)} className="h-12 w-full sm:w-auto px-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/20">Simpan Suplier</Button>
      </DialogFooter>
    </>
  );
}

interface SupplierEditFormProps {
  supplier: any;
  onUpdate: (data: any) => void;
  onDelete: () => void;
  onCancel: () => void;
}

export function SupplierEditForm({ supplier, onUpdate, onDelete, onCancel }: SupplierEditFormProps) {
  const [data, setData] = useState(supplier);
  const [isCreating, setIsCreating] = useState(false);
  const [createdAccount, setCreatedAccount] = useState<{ username: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const APP_URL = "https://jjsmanage.toserbaselamat.id";

  const generatePassword = () => {
    const bytes = new Uint8Array(9);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(36).padStart(2, "0"))
      .join("")
      .slice(0, 14);
  };

  const formatPhoneForWa = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    if (digits.startsWith("8")) return "62" + digits;
    return digits;
  };

  const buildWhatsAppMessage = (username: string, password: string) => {
    const greetingName = data.ownerName?.trim() || data.name;
    return [
      `Halo *${greetingName}*,`,
      `Akun *JjsManage* Anda untuk UMKM *${data.name}* sudah aktif.`,
      "",
      `Link Login:`,
      APP_URL,
      "",
      `Username: *${username}*`,
      `Password Default: *${password}*`,
      "",
      `Langkah selanjutnya:`,
      `1. Login menggunakan username & password di atas.`,
      `2. Buka menu *Panduan* di dalam JjsManage (${APP_URL}/panduan) untuk cara pasang aplikasi di HP, aktifkan notifikasi & nada dering, cek saldo, tabungan, potongan, serta cetak barcode.`,
      `3. Segera ganti password bawaan di menu *Pengaturan* demi keamanan akun.`,
      "",
      `Terima kasih,`,
      `*Admin JjsManage*`,
    ].join("\n");
  };

  const handleOpenWhatsApp = () => {
    if (!createdAccount) return;
    const message = buildWhatsAppMessage(createdAccount.username, createdAccount.password);
    const encodedMessage = encodeURIComponent(message);
    const phone = formatPhoneForWa(data.phone || "");
    const fallbackUrl = phone
      ? `https://wa.me/${phone}?text=${encodedMessage}`
      : `https://wa.me/?text=${encodedMessage}`;

    const isAndroid = /Android/i.test(navigator.userAgent);
    if (isAndroid) {
      const query = phone ? `phone=${phone}&text=${encodedMessage}` : `text=${encodedMessage}`;
      const intentUrl = `intent://send?${query}#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};end`;
      window.location.href = intentUrl;
      return;
    }

    window.open(fallbackUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyMessage = async () => {
    if (!createdAccount) return;
    const message = buildWhatsAppMessage(createdAccount.username, createdAccount.password);
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      toast.success("Pesan akun berhasil disalin");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin pesan");
    }
  };

  const handleCreateAccount = async () => {
    try {
      setIsCreating(true);
      const username = data.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const password = generatePassword();
      
      const res = await fetch("/api/users", {
        method: "POST",
        body: JSON.stringify({
          username,
          password,
          name: data.name,
          role: "SUPPLIER",
          supplierId: data.id
        }),
        headers: { "Content-Type": "application/json" }
      });
      
      const responseData = await res.json();
      
      if (res.ok) {
        setCreatedAccount({ username, password });
        toast.success("Akun berhasil dibuat!", {
          description: `Username: ${username} | Password: ${password}`
        });
      } else {
        toast.error(responseData.error || "Gagal membuat akun");
      }
    } catch (e) {
      toast.error("Terjadi kesalahan");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="edit-name" className="text-slate-300 font-bold ml-1">Nama UMKM</Label>
          <Input
            id="edit-name"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-ownerName" className="text-slate-300 font-bold ml-1">Nama Pemilik</Label>
          <Input
            id="edit-ownerName"
            value={data.ownerName || ""}
            onChange={(e) => setData({ ...data, ownerName: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-phone" className="text-slate-300 font-bold ml-1">No. WhatsApp</Label>
          <Input
            id="edit-phone"
            type="tel"
            placeholder="Contoh: 081234567890"
            value={data.phone || ""}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-bankName" className="text-slate-300 font-bold ml-1">Nama Bank</Label>
          <Input
            id="edit-bankName"
            value={data.bankName || ""}
            onChange={(e) => setData({ ...data, bankName: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-accountNumber" className="text-slate-300 font-bold ml-1">No Rekening</Label>
          <Input
            id="edit-accountNumber"
            value={data.accountNumber || ""}
            onChange={(e) => setData({ ...data, accountNumber: e.target.value })}
            className="h-11 bg-card/40 border border-white/5 rounded-xl focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
          />
        </div>

        <div className="pt-1 space-y-3 sm:col-span-2">
          <Button 
            type="button"
            variant="outline" 
            disabled={isCreating}
            className="w-full h-12 rounded-xl border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 font-bold transition-all"
            onClick={handleCreateAccount}
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Membuat Akun...
              </>
            ) : (
              "Buat Akun Login"
            )}
          </Button>

          {createdAccount && (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Akun Login Berhasil Dibuat</span>
              </div>

              <div className="rounded-xl bg-black/40 border border-white/5 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Username</span>
                  <span className="font-mono font-bold text-white select-all">{createdAccount.username}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Password Default</span>
                  <span className="font-mono font-bold text-emerald-400 select-all">{createdAccount.password}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="w-full sm:w-auto sm:flex-1 h-11 shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20"
                >
                  <MessageCircle className="w-4 h-4 mr-1.5 shrink-0" />
                  Kirim ke WhatsApp
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyMessage}
                  className="w-full sm:w-auto h-11 shrink-0 rounded-xl border-white/10 text-slate-300 hover:bg-white/10 font-bold text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400 shrink-0" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                      Salin Pesan
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-3 pt-4 border-t border-white/10">
        <Button 
          variant="ghost" 
          onClick={onDelete} 
          className="h-12 w-full sm:w-auto rounded-xl text-red-400 hover:text-white hover:bg-red-500/10 font-bold"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Hapus UMKM
        </Button>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button variant="ghost" onClick={onCancel} className="h-12 flex-1 sm:flex-none rounded-xl text-slate-400 hover:text-white hover:bg-white/5 font-bold">Batal</Button>
          <Button onClick={() => onUpdate(data)} className="h-12 flex-1 sm:flex-none px-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/20">Update</Button>
        </div>
      </DialogFooter>
    </>
  );
}
