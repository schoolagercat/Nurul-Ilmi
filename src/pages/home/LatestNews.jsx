import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { formatDateId, isEmptyValue } from '../../utils/helpers';

export default function LatestNews({ news }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-xl font-extrabold text-primary-dark sm:text-2xl">
              Berita Terbaru
            </h2>
            <Link
              to="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-dark hover:underline"
            >
              <span>Semua berita</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {news.map((item) => (
              <Link
                key={item.id}
                to={`/berita/${item.slug}`}
                className="flex flex-col justify-between rounded-3xl border border-primary/15 bg-white p-5 transition-colors hover:border-primary/40"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-ink/65">
                    <span className="font-bold text-primary">{item.kategori}</span>
                    {!isEmptyValue(item.tanggal) && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDateId(item.tanggal)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-lg font-extrabold text-primary-dark">
                    {item.judul}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/80">
                    {item.ringkasan}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                  Baca selengkapnya
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
  );
}
