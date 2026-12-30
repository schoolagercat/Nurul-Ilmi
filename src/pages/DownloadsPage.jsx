import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getDownloads } from '../services/contentService';
import { formatDateId, isEmptyValue } from '../utils/helpers';

export default function DownloadsPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getDownloads();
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
        title="Unduhan"
        subtitle="Kumpulan dokumen resmi, formulir, dan panduan akademik sekolah yang dapat diunduh."
        breadcrumbs={[{ label: 'Akademik' }, { label: 'Unduhan' }]}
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

        {notice && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-accent/60 bg-accent/20 px-5 py-3.5 text-sm font-semibold text-primary-dark"
          >
            {notice}
          </div>
        )}

        {status === 'loading' && <LoadingState message="Memuat daftar dokumen..." />}
        {status === 'error' && (
          <ErrorState message="Daftar dokumen unduhan gagal dimuat." onRetry={loadData} />
        )}
        {status === 'success' && filtered.length === 0 && (
          <EmptyState
            title="Dokumen unduhan segera hadir"
            message="Formulir dan file resmi sekolah akan tersedia di sini."
          />
        )}

        {status === 'success' && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((item) => (
              <Card
                key={item.id}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-mist text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                      {!isEmptyValue(item.kategori) && (
                        <span className="text-primary">
                          {item.kategori}
                        </span>
                      )}
                      {!isEmptyValue(item.format) && (
                        <span className="text-ink/70">
                          {item.format}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-base font-extrabold text-primary-dark">
                      {item.judul}
                    </h2>
                    {(!isEmptyValue(item.ukuran) || !isEmptyValue(item.tanggal)) && (
                      <p className="mt-1 text-xs text-ink/65">
                        {!isEmptyValue(item.ukuran) ? `Ukuran: ${item.ukuran}` : ''}
                        {!isEmptyValue(item.ukuran) && !isEmptyValue(item.tanggal) ? ' · ' : ''}
                        {!isEmptyValue(item.tanggal) ? formatDateId(item.tanggal) : ''}
                      </p>
                    )}
                  </div>
                </div>

                {!isEmptyValue(item.url) ? (
                  <Button
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="sm"
                    className="self-start sm:self-center shrink-0"
                  >
                    <Download className="h-4 w-4" />
                    Unduh
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() =>
                      setNotice(`File "${item.judul}" segera hadir.`)
                    }
                    className="self-start sm:self-center shrink-0"
                  >
                    <Download className="h-4 w-4" />
                    Segera Hadir
                  </Button>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
