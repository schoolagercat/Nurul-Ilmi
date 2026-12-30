import { useCallback, useEffect, useState } from 'react';
import { BookOpenCheck, Star } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getPrograms } from '../services/academicService';
import { displayOrSoon, isEmptyValue } from '../utils/helpers';

export default function ProgramsPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getPrograms();
      setItems(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div>
      <OrganicPageHeader
        title="Program Sekolah"
        subtitle="Program pembelajaran dan pembiasaan di SD Muhammadiyah Nurul Ilmi Karangdowo."
        breadcrumbs={[{ label: 'Akademik' }, { label: 'Program' }]}
      />

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:px-8">
        {status === 'loading' && <LoadingState message="Memuat program sekolah..." />}
        {status === 'error' && (
          <ErrorState message="Data program sekolah gagal dimuat." onRetry={loadData} />
        )}
        {status === 'success' && items.length === 0 && (
          <EmptyState
            title="Informasi program segera hadir"
            message="Rincian program pembelajaran akan ditampilkan di sini."
          />
        )}

        {status === 'success' && items.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card
                key={item.id}
                variant={item.unggulan ? 'primary' : 'white'}
                hover
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        item.unggulan ? 'text-soft-green' : 'text-primary'
                      }`}
                    >
                      <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {displayOrSoon(item.kategori, 'Program')}
                    </span>
                    {item.unggulan && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-accent">
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        Unggulan
                      </span>
                    )}
                  </div>

                  <h2
                    className={`mt-4 text-xl font-extrabold ${
                      item.unggulan ? 'text-white' : 'text-primary-dark'
                    }`}
                  >
                    {displayOrSoon(item.nama)}
                  </h2>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      item.unggulan ? 'text-white/90' : 'text-ink/80'
                    }`}
                  >
                    {displayOrSoon(item.deskripsi, 'Keterangan program segera hadir.')}
                  </p>
                </div>

                {!isEmptyValue(item.sasaran) && (
                  <p
                    className={`mt-5 border-t pt-3 text-xs font-semibold ${
                      item.unggulan
                        ? 'border-white/20 text-soft-green'
                        : 'border-primary/10 text-ink/65'
                    }`}
                  >
                    Sasaran: {item.sasaran}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/15 bg-mist p-6">
          <div>
            <h3 className="text-base font-extrabold text-primary-dark">
              Lihat Kegiatan Ekstrakurikuler
            </h3>
            <p className="mt-1 text-sm text-ink/80">
              Tahfidz, Kaligrafi, Menari, Calistung (unggulan), Bahasa Inggris, Tapak Suci, dan Hizbul Wathan.
            </p>
          </div>
          <Button to="/ekstrakurikuler" variant="primary" size="sm">
            Buka Ekstrakurikuler
          </Button>
        </div>
      </section>
    </div>
  );
}
