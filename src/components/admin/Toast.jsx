import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => {
      onClose?.();
    }, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] max-w-sm"
    >
      <div
        className={`flex items-start gap-3 rounded-[18px] px-4 py-3.5 text-sm font-bold shadow-lg border ${
          isSuccess
            ? 'bg-primary-dark text-white border-fresh/40'
            : 'bg-accent text-ink border-primary-dark/20'
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-soft-green" />
        ) : (
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary-dark" />
        )}
        <p className="flex-1 leading-snug">{message}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="rounded-full p-0.5 opacity-80 hover:opacity-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
