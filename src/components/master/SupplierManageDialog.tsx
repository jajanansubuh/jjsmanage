import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SupplierEditForm } from "./SupplierForm";

interface SupplierManageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedSupplier: any;
  onUpdateSupplier: (data: any) => void;
  onDeleteRequest: () => void;
}

export function SupplierManageDialog({
  isOpen,
  onOpenChange,
  selectedSupplier,
  onUpdateSupplier,
  onDeleteRequest
}: SupplierManageDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950/95 backdrop-blur-xl border-zinc-800 rounded-3xl shadow-2xl w-[95vw] max-w-md sm:max-w-2xl max-h-[85dvh] sm:max-h-[90vh] overflow-y-auto p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-white">Kelola Suplier</DialogTitle>
          <DialogDescription className="text-zinc-400 font-medium">Ubah atau hapus data suplier ini.</DialogDescription>
        </DialogHeader>
        {selectedSupplier && (
          <SupplierEditForm
            supplier={selectedSupplier}
            onUpdate={onUpdateSupplier}
            onDelete={onDeleteRequest}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
