import { useCallback, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import PhotoPlaceholder from '../components/ui/PhotoPlaceholder';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getGalleryItems } from '../services/contentService';
import { displayOrSoon, formatDateId, isEmptyValue } from '../utils/helpers';

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [selected, setSelected] = useState(null);

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getGalleryItems();
      setItems(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') setSelected(null);
    }
    if (selected) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [selected]);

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
        title="Galeri Kegiatan"
        subtitle="Dokumentasi foto aktivitas belajar, ekstrakurikuler, dan suasana SD Muhammadiyah Nurul Ilmi Karangdowo."
        breadcrumbs={[{ label: 'Galeri' }]}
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

        {status === 'loading' && <LoadingState message="Memuat galeri foto..." />}
        {status === 'error' && (
          <ErrorState message="Galeri foto gagal dimuat." onRetry={loadData} />
        )}
        {status === 'success' && filtered.length === 0 && (
          <div className="space-y-6">
            <EmptyState
              title="Galeri foto segera hadir"
              message="Dokumentasi kegiatan sekolah akan tampil di sini."
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="overflow-hidden p-0">
                <PhotoPlaceholder variant="gedung" />
              </Card>
              <Card className="overflow-hidden p-0">
                <PhotoPlaceholder variant="kegiatan" />
              </Card>
              <Card className="overflow-hidden p-0">
                <PhotoPlaceholder variant="fasilitas" />
              </Card>
            </div>
          </div>
        )}

        {status === 'success' && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="block w-full text-left rounded-[20px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 cursor-pointer"
              >
                <Card hover className="overflow-hidden p-0 h-full">
                  {item.gambar ? (
                    <img
                      src={item.gambar}
                      alt={displayOrSoon(item.judul, 'Foto Galeri')}
                      className="h-52 w-full object-cover"
                    />
                  ) : (
                    <PhotoPlaceholder variant="kegiatan" compact className="h-52" />
                  )}
                  <div className="p-5">
                    {!isEmptyValue(item.kategori) && (
                      <p className="text-xs font-bold text-primary">
                        {item.kategori}
                      </p>
                    )}
                    <h2 className="mt-1.5 text-base font-extrabold text-primary-dark">
                      {displayOrSoon(item.judul)}
                    </h2>
                    {!isEmptyValue(item.tanggal) && (
                      <p className="mt-1 text-xs text-ink/65">
                        {formatDateId(item.tanggal)}
                      </p>
                    )}
                  </div>
                </Card>
              </button>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.judul}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl overflow-hidden rounded-xl border border-primary/20 bg-white"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup pratinjau"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-primary-dark hover:bg-mist cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {selected.gambar ? (
              <img
                src={selected.gambar}
                alt={displayOrSoon(selected.judul, 'Foto Galeri')}
                className="max-h-[65vh] w-full object-contain bg-surface"
              />
            ) : (
              <PhotoPlaceholder variant="kegiatan" className="h-64" />
            )}

            <div className="p-6">
              {!isEmptyValue(selected.kategori) && (
                <p className="text-xs font-bold text-primary">
                  {selected.kategori}
                </p>
              )}
              <h3 className="mt-1.5 text-lg font-extrabold text-primary-dark">
                {displayOrSoon(selected.judul)}
              </h3>
              {!isEmptyValue(selected.keterangan) && (
                <p className="mt-1.5 text-sm text-ink/80">{selected.keterangan}</p>
              )}
              {!isEmptyValue(selected.tanggal) && (
                <p className="mt-2 text-xs text-ink/60">
                  Tanggal: {formatDateId(selected.tanggal)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
