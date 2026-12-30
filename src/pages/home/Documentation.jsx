import { Link } from 'react-router-dom';
import PhotoPlaceholder from '../../components/ui/PhotoPlaceholder';

export default function Documentation({ photo }) {
  const items = [
    { to: '/profil', variant: 'gedung', title: 'Gedung sekolah', text: 'Profil dan alamat sekolah', photo, size: 'md:col-span-2 md:row-span-2' },
    { to: '/galeri', variant: 'kegiatan', title: 'Kegiatan siswa', text: 'Dokumentasi belajar dan ekskul' },
    { to: '/fasilitas', variant: 'fasilitas', title: 'Fasilitas', text: 'Sarana dan prasarana belajar' },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h2 className="text-3xl font-bold text-primary-dark">Lihat sekolah kami</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <Link key={item.to} to={item.to} className={`group flex flex-col overflow-hidden rounded-3xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl ${item.size || ''}`}>
            <div className="min-h-40 flex-1">
              {item.photo ? (
                <img src={item.photo} alt={item.title} className="h-full w-full object-cover" />
              ) : (
                <PhotoPlaceholder variant={item.variant} compact className="h-full" />
              )}
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-primary-dark group-hover:text-fresh">{item.title}</h3>
              <p className="text-xs text-ink/70">{item.text}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
