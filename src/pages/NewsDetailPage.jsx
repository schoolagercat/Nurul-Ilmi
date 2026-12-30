import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Newspaper, User } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getNewsBySlug } from '../services/contentService';
import { formatDateId, isEmptyValue } from '../utils/helpers';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [status, setStatus] = useState('loading');

  const loadArticle = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getNewsBySlug(slug);
      setArticle(data || null);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, [slug]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  return (
    <div>
      <OrganicPageHeader
        title={article ? article.judul : 'Detail Berita'}
        badge={article?.kategori}
        breadcrumbs={[
          { label: 'Berita', to: '/berita' },
          { label: article ? 'Artikel' : 'Detail' },
        ]}
      />

      <section className="mx-auto max-w-4xl px-5 py-10 sm:px-6 lg:px-8">
        <Button to="/berita" variant="outline" size="sm" className="mb-6">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Berita
        </Button>

        {status === 'loading' && <LoadingState message="Memuat artikel berita..." />}
        {status === 'error' && (
          <ErrorState message="Artikel berita gagal dimuat." onRetry={loadArticle} />
        )}
        {status === 'success' && !article && (
          <EmptyState
            title="Artikel tidak ditemukan"
            message="Berita yang Anda cari tidak tersedia atau telah dihapus."
            actionLabel="Lihat Berita Lain"
            actionTo="/berita"
          />
        )}

        {status === 'success' && article && (
          <Card className="overflow-hidden p-0">
            {article.gambar ? (
              <img
                src={article.gambar}
                alt={article.judul}
                className="h-64 w-full object-cover sm:h-80"
              />
            ) : (
              <div className="flex h-52 flex-col items-center justify-center gap-2 bg-soft-green/75 text-primary sm:h-64">
                <Newspaper className="h-12 w-12" />
                <span className="text-xs font-bold">Gambar segera hadir</span>
              </div>
            )}

            <div className="p-6 sm:p-8">
              {(!isEmptyValue(article.tanggal) || !isEmptyValue(article.penulis)) && (
                <div className="flex flex-wrap items-center gap-4 border-b border-primary/10 pb-4 text-xs font-semibold text-ink/70 sm:text-sm">
                  {!isEmptyValue(article.tanggal) && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-primary" />
                      {formatDateId(article.tanggal)}
                    </span>
                  )}
                  {!isEmptyValue(article.penulis) && (
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-4 w-4 text-primary" />
                      Penulis: {article.penulis}
                    </span>
                  )}
                </div>
              )}

              <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/90 sm:text-base">
                {!isEmptyValue(article.ringkasan) && (
                  <p className="font-semibold text-primary-dark">{article.ringkasan}</p>
                )}
                {Array.isArray(article.isi) &&
                  article.isi.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </div>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
