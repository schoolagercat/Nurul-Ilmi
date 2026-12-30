import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import { ErrorState, LoadingState } from '../../components/ui/StatusState';
import { useAuth } from '../../providers/AuthProvider';
import { getDashboardSummary } from '../../services/dashboardService';
import { ROLE_LABELS } from '../../utils/permissions';

export default function AdminDashboardPage() {
  const { user, can } = useAuth();
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState('loading');

  const loadSummary = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getDashboardSummary(user?.role);
      setSummary(data);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, [user?.role]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const statCards = summary
    ? [
        { label: 'Berita', value: summary.counts.berita, to: '/admin/berita', show: can('berita') },
        { label: 'Guru & Staf', value: summary.counts.guru, to: '/admin/guru-staf', show: can('guru') },
        { label: 'Fasilitas', value: summary.counts.fasilitas, to: '/admin/fasilitas', show: can('fasilitas') },
        { label: 'Ekstrakurikuler', value: summary.counts.ekstrakurikuler, to: '/admin/ekstrakurikuler', show: can('ekstrakurikuler') },
        { label: 'Galeri', value: summary.counts.galeri, to: '/admin/galeri', show: can('galeri') },
        {
          label: 'Pesan Masuk',
          value: summary.counts.pesan,
          note:
            summary.counts.pesanBelumDibaca > 0
              ? `${summary.counts.pesanBelumDibaca} belum dibaca`
              : null,
          to: '/admin/pesan',
          show: can('pesan'),
        },
        {
          label: 'Pendaftar PPDB',
          value: summary.counts.pendaftar,
          note:
            summary.counts.pendaftarBaru > 0
              ? `${summary.counts.pendaftarBaru} baru`
              : null,
          to: '/admin/pendaftar',
          show: can('pendaftar'),
        },
        { label: 'Pengguna', value: summary.counts.pengguna, to: '/admin/pengguna', show: can('pengguna') },
      ].filter((card) => card.show)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex rounded-full bg-soft-green px-3.5 py-1 text-xs font-extrabold text-primary-dark">
          {ROLE_LABELS[user?.role] || user?.role}
        </span>
        <h1 className="mt-2.5 text-2xl font-extrabold text-primary-dark sm:text-3xl">
          Dashboard Pengelola
        </h1>
        <p className="mt-1 text-sm text-ink/80">
          Selamat datang, <strong>{user?.nama}</strong>. Semua perubahan di panel ini langsung tampil pada halaman publik.
        </p>
      </div>

      {status === 'loading' && <LoadingState message="Memeriksa kelengkapan data..." />}
      {status === 'error' && (
        <ErrorState message="Gagal memuat ringkasan dashboard." onRetry={loadSummary} />
      )}

      {status === 'success' && summary && (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {statCards.map((card) => (
              <Link
                key={card.label}
                to={card.to}
                className="block rounded-[20px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
              >
                <Card hover className="p-5 h-full">
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-primary-dark">
                    {card.value}
                  </p>
                  {card.note && (
                    <span className="mt-2 inline-flex rounded-full bg-accent/30 px-2.5 py-0.5 text-[11px] font-bold text-primary-dark">
                      {card.note}
                    </span>
                  )}
                </Card>
              </Link>
            ))}
          </div>

          {/* Checklist Data Kosong */}
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {summary.missingItems.length > 0 ? (
                  <AlertCircle className="h-5 w-5 text-accent" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-fresh" />
                )}
                <h2 className="text-lg font-extrabold text-primary-dark">
                  {summary.missingItems.length > 0
                    ? `Daftar Isian yang Masih Kosong (${summary.missingItems.length})`
                    : 'Semua Data Utama Sudah Terisi'}
                </h2>
              </div>
            </div>

            {summary.missingItems.length === 0 ? (
              <p className="mt-3 text-sm text-ink/80">
                Seluruh bagian yang menjadi hak akses peran Anda sudah dilengkapi.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-primary/10">
                {summary.missingItems.map((item, idx) => (
                  <li
                    key={`${item.label}-${idx}`}
                    className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="inline-flex rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-primary">
                        {item.kategori}
                      </span>
                      <p className="mt-1 text-sm font-bold text-primary-dark">{item.label}</p>
                    </div>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 self-start rounded-full bg-soft-green px-4 py-1.5 text-xs font-extrabold text-primary-dark hover:bg-[#c8e7a8] sm:self-center shrink-0"
                    >
                      Isi Sekarang
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
