import { Building2, Camera, School } from 'lucide-react';

const VARIANTS = {
  gedung: {
    title: 'Foto Gedung Sekolah',
    caption: 'Tampak depan & lingkungan sekolah',
    Icon: Building2,
  },
  kegiatan: {
    title: 'Foto Kegiatan Sekolah',
    caption: 'Dokumentasi belajar & ekstrakurikuler',
    Icon: Camera,
  },
  fasilitas: {
    title: 'Foto Fasilitas Sekolah',
    caption: 'Ruang kelas, ibadah & sarana belajar',
    Icon: School,
  },
};

export default function PhotoPlaceholder({
  variant = 'kegiatan',
  title,
  caption,
  className = '',
  compact = false,
}) {
  const config = VARIANTS[variant] || VARIANTS.kegiatan;
  const Icon = config.Icon;
  const displayTitle = title || config.title;
  const displayCaption = caption || config.caption;

  return (
    <div
      className={`flex flex-col items-center justify-center bg-mist text-center text-primary ${
        compact ? 'h-44 px-4 py-5' : 'aspect-[16/10] w-full px-5 py-6'
      } ${className}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-primary border border-primary/15">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-bold text-primary-dark">{displayTitle}</p>
      <p className="mt-0.5 text-xs text-ink/70">{displayCaption}</p>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-primary/80">
        Segera hadir
      </p>
    </div>
  );
}
