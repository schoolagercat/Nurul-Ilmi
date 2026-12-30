import { AlertTriangle, Trash2 } from 'lucide-react';
import Button from '../ui/Button';

export default function ConfirmModal({
  open,
  title = 'Konfirmasi Hapus',
  message = 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.',
  confirmLabel = 'Ya, Hapus',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-primary-dark/60 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[20px] bg-white p-6 soft-shadow"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/25 text-primary-dark">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 id="confirm-modal-title" className="text-lg font-extrabold text-primary-dark">
              {title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={onCancel}>
            Batal
          </Button>
          <Button variant="accent" size="sm" onClick={onConfirm}>
            <Trash2 className="h-4 w-4" />
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
