import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PhotoPlaceholder from '../../components/ui/PhotoPlaceholder';
import { displayOrSoon, isEmptyValue } from '../../utils/helpers';

const FALLBACK = {
  nama: 'Calistung',
  deskripsi:
    'Program unggulan SD Muhammadiyah Nurul Ilmi untuk mendampingi siswa menguasai kemampuan membaca, menulis, dan berhitung.',
};
const TILE_COLORS = ['bg-sky', 'bg-peach', 'bg-soft-green'];

export default function Programs({ ekskul }) {
  const featured = ekskul.find((item) => item.id === 'calistung' || item.unggulan) || FALLBACK;
  const others = ekskul.filter((item) => item.id !== featured.id && item.nama !== featured.nama);

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="grid overflow-hidden rounded-[2rem] bg-accent md:grid-cols-2">
        {featured.foto ? (
          <img src={featured.foto} alt={`Kegiatan ${featured.nama}`} className="h-full min-h-56 w-full object-cover" />
        ) : (
          <PhotoPlaceholder variant="kegiatan" title={`Foto kegiatan ${featured.nama}`} className="h-full min-h-56" />
        )}
        <div className="p-8 sm:p-10">
          <p className="font-extrabold text-primary-dark">Kegiatan unggulan</p>
          <h2 className="mt-1 text-4xl font-bold text-primary-dark">{featured.nama}</h2>
          <p className="mt-3 leading-relaxed">{displayOrSoon(featured.deskripsi)}</p>
          <Link to="/ekstrakurikuler" className="mt-6 inline-flex items-center gap-2 font-extrabold text-primary-dark hover:underline">
            Lihat ekstrakurikuler <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {others.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          {others.map((item, i) => (
            <li key={item.id} className={`${TILE_COLORS[i % TILE_COLORS.length]} rounded-2xl p-5`}>
              <h3 className="text-lg font-semibold text-primary-dark">{item.nama}</h3>
              {!isEmptyValue(item.kategori) && <p className="text-xs">{item.kategori}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
