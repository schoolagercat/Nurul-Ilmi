import Button from '../../components/ui/Button';
import PhotoPlaceholder from '../../components/ui/PhotoPlaceholder';

export default function Hero({ siteInfo, photo }) {
  const facts = [
    ['Tahun berdiri', siteInfo.tahunBerdiri, 'bg-accent'],
    ['Akreditasi', siteInfo.akreditasi, 'bg-sky'],
    ['NPSN', siteInfo.npsn, 'bg-peach'],
  ];

  return (
    <section className="mx-auto max-w-6xl px-3 pt-4 sm:px-6 lg:px-8">
      <div className="chalk-grid grid items-center gap-10 rounded-[2.5rem] bg-primary-dark px-6 pb-16 pt-10 text-white sm:px-10 lg:grid-cols-2 lg:pt-14">
        <div>
          <p className="font-bold text-accent">{siteInfo.kecamatan}</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">{siteInfo.taglineHero}</h1>
          <p className="mt-5 max-w-md leading-relaxed text-white/85">{siteInfo.deskripsiHero}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/ppdb" variant="accent" size="lg">Daftar PPDB</Button>
            <Button to="/profil" variant="white" size="lg">Profil sekolah</Button>
          </div>
        </div>
        <div className="rotate-2 overflow-hidden rounded-3xl border-8 border-white bg-white shadow-2xl">
          {photo ? (
            <img src={photo} alt={`Gedung dan kegiatan ${siteInfo.nama}`} className="aspect-[4/3] w-full object-cover" />
          ) : (
            <PhotoPlaceholder variant="gedung" title="Foto gedung atau kegiatan sekolah" caption={siteInfo.nama} />
          )}
        </div>
      </div>

      <dl className="relative -mt-8 grid gap-3 px-4 sm:grid-cols-3 sm:px-10">
        {facts.map(([label, value, color]) => (
          <div key={label} className={`${color} rounded-2xl px-5 py-3 text-primary-dark shadow-lg`}>
            <dt className="text-xs font-bold">{label}</dt>
            <dd className="font-display text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
