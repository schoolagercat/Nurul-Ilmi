import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Newspaper, Search } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getNewsList } from '../services/contentService';
import { formatDateId, isEmptyValue } from '../utils/helpers';

export default function NewsListPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getNewsList();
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
    const lower = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchCat = activeCategory === 'Semua' || item.kategori === activeCategory;
      const matchQuery =
        !lower ||
        item.judul?.toLowerCase().includes(lower) ||
        item.ringkasan?.toLowerCase().includes(lower);
      return matchCat && matchQuery;
    });
  }, [items, activeCategory, query]);

  return (
    <div>
      <OrganicPageHeader
        title="Berita & Pengumuman"
        subtitle="Informasi terbaru seputar kegiatan, pengumuman, dan kabar sekolah."
        breadcrumbs={[{ label: 'Berita' }]}
      />

      <section className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {items.length > 0 && (
          <div className="mb-8 flex flex-col gap-4 border-b border-primary/12 pb-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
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

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari berita..."
                aria-label="Cari berita"
                className="w-full rounded-lg border border-primary/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink/45 focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15"
              />
            </div>
          </div>
        )}

        {status === 'loading' && <LoadingState message="Memuat daftar berita..." />}
        {status === 'error' && (
          <ErrorState message="Daftar berita gagal dimuat." onRetry={loadData} />
        )}
        {status === 'success' && filtered.length === 0 && (
          <EmptyState
            title={items.length === 0 ? 'Berita segera hadir' : 'Berita tidak ditemukan'}
            message={
              items.length === 0
                ? 'Pengumuman dan kabar kegiatan sekolah akan ditampilkan di sini.'
                : 'Tidak ada berita yang sesuai dengan pencarian atau filter saat ini.'
            }
            actionLabel={query || activeCategory !== 'Semua' ? 'Reset Filter' : undefined}
            onAction={() => {
              setQuery('');
              setActiveCategory('Semua');
            }}
          />
        )}

        {status === 'success' && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <Link
                key={item.id}
                to={`/berita/${item.slug}`}
                className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
              >
                <Card hover className="flex h-full flex-col overflow-hidden p-0">
                  {item.gambar ? (
                    <img
                      src={item.gambar}
                      alt={item.judul}
                      className="h-44 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-44 flex-col items-center justify-center gap-2 bg-soft-green/70 text-primary">
                      <Newspaper className="h-10 w-10" />
                      <span className="text-xs font-bold">Gambar segera hadir</span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                        <span className="text-primary">
                          {item.kategori}
                        </span>
                        {!isEmptyValue(item.tanggal) && (
                          <span className="inline-flex items-center gap-1 text-ink/65">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDateId(item.tanggal)}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-lg font-extrabold text-primary-dark">
                        {item.judul}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-ink/80">
                        {item.ringkasan}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                      Baca selengkapnya
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
