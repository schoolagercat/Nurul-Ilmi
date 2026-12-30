import { useCallback, useEffect, useMemo, useState } from 'react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import PhotoPlaceholder from '../components/ui/PhotoPlaceholder';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getFacilities } from '../services/schoolService';
import { displayOrSoon, isEmptyValue } from '../utils/helpers';

export default function FacilitiesPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [activeCategory, setActiveCategory] = useState('Semua');

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getFacilities();
      setItems(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.kategori).filter(Boolean)));
    return ['Semua', ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (activeCategory === 'Semua') return items;
    return items.filter((item) => item.kategori === activeCategory);
  }, [items, activeCategory]);

  return (
    <div>
      <OrganicPageHeader
        title="Fasilitas Sekolah"
        subtitle="Sarana dan prasarana pendukung kegiatan belajar, ibadah, dan pengembangan siswa."
        breadcrumbs={[
          { label: 'Profil', to: '/profil' },
          { label: 'Fasilitas' },
        ]}
      />

      <section className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {categories.length > 2 && (
          <div className="mb-6 flex flex-wrap gap-2 border-b border-primary/12 pb-4">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                  activeCategory === cat
                    ? 'bg-primary text-white'
                    : 'bg-white text-ink border border-primary/15 hover:bg-mist'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {status === 'loading' && <LoadingState message="Memuat daftar fasilitas..." />}
        {status === 'error' && (
          <ErrorState message="Daftar fasilitas gagal dimuat." onRetry={loadData} />
        )}
        {status === 'success' && filtered.length === 0 && (
          <div className="space-y-6">
            <EmptyState
              title="Informasi fasilitas segera hadir"
              message="Dokumentasi sarana dan prasarana sekolah sedang disiapkan."
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="overflow-hidden p-0">
                <PhotoPlaceholder variant="gedung" compact />
              </Card>
              <Card className="overflow-hidden p-0">
                <PhotoPlaceholder variant="fasilitas" compact />
              </Card>
              <Card className="overflow-hidden p-0">
                <PhotoPlaceholder variant="kegiatan" compact />
              </Card>
            </div>
          </div>
        )}

        {status === 'success' && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <Card key={item.id} hover className="overflow-hidden p-0">
                {item.foto ? (
                  <img
                    src={item.foto}
                    alt={displayOrSoon(item.nama, 'Fasilitas')}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <PhotoPlaceholder variant="fasilitas" compact />
                )}

                <div className="p-5 sm:p-6">
                  {!isEmptyValue(item.kategori) && (
                    <p className="text-xs font-bold text-primary">
                      {item.kategori}
                    </p>
                  )}
                  <h2 className="mt-1.5 text-lg font-extrabold text-primary-dark">
                    {displayOrSoon(item.nama)}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink/80">
                    {displayOrSoon(item.deskripsi, 'Deskripsi segera hadir.')}
                  </p>
                  {!isEmptyValue(item.kondisi) && (
                    <p className="mt-3 text-xs font-semibold text-ink/65">
                      Kondisi: {item.kondisi}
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
