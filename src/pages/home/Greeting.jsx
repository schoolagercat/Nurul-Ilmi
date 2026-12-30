import { Link } from 'react-router-dom';
import { ArrowRight, UserRound } from 'lucide-react';
import { displayOrSoon, isEmptyValue } from '../../utils/helpers';

export default function Greeting({ sambutan }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[auto_1fr] md:items-start md:gap-8">
          <div className="shrink-0">
            {sambutan?.foto ? (
              <img
                src={sambutan.foto}
                alt={displayOrSoon(sambutan.nama, 'Kepala Sekolah')}
                className="aspect-[4/5] w-40 rounded-3xl border border-primary/15 object-cover object-top sm:w-48 md:w-56"
              />
            ) : (
              <div className="flex aspect-[4/5] w-40 items-center justify-center rounded-3xl border border-primary/15 bg-mist text-primary sm:w-48 md:w-56">
                <UserRound className="h-14 w-14" aria-hidden="true" />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-4 w-1 rounded-full bg-accent" aria-hidden="true" />
              <h2 className="text-xl font-extrabold text-primary-dark sm:text-2xl">
                Sambutan Kepala Sekolah
              </h2>
            </div>
            <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-ink/85 sm:text-[15px]">
              {isEmptyValue(sambutan?.pesan) ? 'Segera hadir' : sambutan.pesan}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-3">
              <p className="text-xs font-bold text-primary">
                {!isEmptyValue(sambutan?.nama) ? `${sambutan.nama} · ` : ''}
                {displayOrSoon(sambutan?.jabatan, 'Kepala Sekolah')}
              </p>
              <Link
                to="/profil"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-dark hover:underline"
              >
                <span>Profil sekolah</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
  );
}
