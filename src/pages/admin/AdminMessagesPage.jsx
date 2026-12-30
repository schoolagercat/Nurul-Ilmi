import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, Trash2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/StatusState';
import ConfirmModal from '../../components/admin/ConfirmModal';
import Toast from '../../components/admin/Toast';
import {
  deleteContactMessage,
  getContactMessages,
  markMessageRead,
} from '../../services/contactService';
import { formatDateId } from '../../utils/helpers';

export default function AdminMessagesPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getContactMessages();
      setItems(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleRead = async (item) => {
    try {
      await markMessageRead(item.id, !item.dibaca);
      setToast({
        message: !item.dibaca ? 'Ditandai sudah dibaca.' : 'Ditandai belum dibaca.',
        type: 'success',
      });
      await loadData();
    } catch (err) {
      setToast({ message: err?.message || 'Gagal memperbarui status.', type: 'error' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteContactMessage(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ message: 'Pesan berhasil dihapus.', type: 'success' });
      await loadData();
    } catch (err) {
      setToast({ message: err?.message || 'Gagal menghapus pesan.', type: 'error' });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-primary-dark">Pesan Masuk</h1>
        <p className="mt-1 text-sm text-ink/75">
          Pesan yang dikirim melalui halaman <code>/kontak</code> otomatis muncul di sini.
        </p>
      </div>

      {status === 'loading' && <LoadingState message="Memuat pesan masuk..." />}
      {status === 'error' && (
        <ErrorState message="Gagal memuat pesan masuk." onRetry={loadData} />
      )}
      {status === 'success' && items.length === 0 && (
        <EmptyState
          title="Belum ada pesan masuk"
          message="Coba kirim pesan dari halaman Kontak publik untuk melihatnya di sini."
          actionLabel="Buka Halaman Kontak"
          actionTo="/kontak"
        />
      )}

      {status === 'success' && items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              variant={item.dibaca ? 'white' : 'soft'}
              className="space-y-3 p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    {!item.dibaca && (
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-ink">
                        Baru
                      </span>
                    )}
                    <span className="text-ink/65">
                      {formatDateId(item.tanggalKirim)}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-base font-extrabold text-primary-dark">
                    {item.subjek}
                  </h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink/75">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    <strong>{item.nama}</strong> ({item.email})
                    {item.nomorTelepon ? ` · ${item.nomorTelepon}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button variant="white" size="sm" onClick={() => toggleRead(item)}>
                    <Check className="h-3.5 w-3.5" />
                    {item.dibaca ? 'Tandai Belum Dibaca' : 'Tandai Dibaca'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDeleteTarget(item)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </Button>
                </div>
              </div>

              <p className="rounded-2xl bg-white/80 p-3.5 text-sm leading-relaxed text-ink/90 whitespace-pre-line">
                {item.pesan}
              </p>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Pesan?"
        message={`Hapus pesan dari "${deleteTarget?.nama}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}
