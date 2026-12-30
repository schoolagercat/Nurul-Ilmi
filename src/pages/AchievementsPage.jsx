import { useCallback, useEffect, useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getAchievements } from '../services/academicService';
import { displayOrSoon, isEmptyValue } from '../utils/helpers';

const filters = ['Semua', 'Akademik', 'Non-Akademik'];

export default function AchievementsPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [activeFilter, setActiveFilter] = useState('Semua');

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getAchievements();
      setItems(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    if (activeFilter === 'Semua') return items;
    return items.filter((item) => item.kategori === activeFilter);
  }, [items, activeFilter]);

  return (
    <div>
      <OrganicPageHeader
        title="Prestasi"
        subtitle="Catatan capaian akademik maupun non-akademik siswa SD Muhammadiyah Nurul Ilmi Karangdowo."
        breadcrumbs={[{ label: 'Akademik' }, { label: 'Prestasi' }]}
      />

      <section className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {items.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2 border-b border-primary/12 pb-4">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                  activeFilter === filter
                    ? 'bg-primary text-white'
                    : 'bg-white text-ink border border-primary/15 hover:bg-mist'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}

        {status === 'loading' && <LoadingState message="Memuat daftar prestasi..." />}
        {status === 'error' && (
          <ErrorState message="Data prestasi gagal dimuat." onRetry={loadData} />
        )}
        {status === 'success' && filtered.length === 0 && (
          <EmptyState
            title="Data prestasi segera hadir"
            message="Capaian dan prestasi siswa akan ditampilkan di sini."
          />
        )}

        {status === 'success' && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((item) => (
              <Card key={item.id} hover className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent/25 text-primary-dark">
                  <Trophy className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                    <span className="text-primary">
                      {item.kategori}
                    </span>
                    {!isEmptyValue(item.tahun) && (
                      <span className="text-ink/65">Tahun: {item.tahun}</span>
                    )}
                  </div>
                  <h2 className="mt-2 text-lg font-extrabold text-primary-dark">
                    {displayOrSoon(item.judul)}
                  </h2>
                  {(!isEmptyValue(item.tingkat) || !isEmptyValue(item.peserta)) && (
                    <p className="mt-1.5 text-sm text-ink/80">
                      {!isEmptyValue(item.tingkat) ? `Tingkat: ${item.tingkat}` : ''}
                      {!isEmptyValue(item.tingkat) && !isEmptyValue(item.peserta) ? ' · ' : ''}
                      {!isEmptyValue(item.peserta) ? `Peserta: ${item.peserta}` : ''}
                    </p>
                  )}
                  {!isEmptyValue(item.penyelenggara) && (
                    <p className="mt-1 text-xs text-ink/65">
                      Penyelenggara: {item.penyelenggara}
                    </p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
