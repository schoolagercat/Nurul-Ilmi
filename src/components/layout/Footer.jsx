import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { useSite } from '../../providers/SiteProvider';
import { buildSocialUrl, buildWhatsAppUrl, formatWhatsAppDisplay, isEmptyValue } from '../../utils/helpers';

const quickLinks = [
  { label: 'Profil Sekolah', to: '/profil' },
  { label: 'Guru dan Staf', to: '/guru-staf' },
  { label: 'Fasilitas', to: '/fasilitas' },
  { label: 'Program', to: '/program' },
  { label: 'Ekstrakurikuler', to: '/ekstrakurikuler' },
  { label: 'Prestasi', to: '/prestasi' },
  { label: 'Berita', to: '/berita' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'PPDB / SPMB', to: '/ppdb' },
  { label: 'Unduhan', to: '/unduhan' },
  { label: 'Kontak', to: '/kontak' },
];

export default function Footer() {
  const { siteInfo } = useSite();
  const year = new Date().getFullYear();
  const waUrl = buildWhatsAppUrl(
    siteInfo.whatsapp,
    `Assalamu’alaikum, saya ingin bertanya tentang ${siteInfo.nama} ${siteInfo.kecamatan}.`
  );
  const instagramUrl = buildSocialUrl('instagram', siteInfo.sosialMedia?.instagram);
  const tiktokUrl = buildSocialUrl('tiktok', siteInfo.sosialMedia?.tiktok);
  const youtubeUrl = buildSocialUrl('youtube', siteInfo.sosialMedia?.youtube);

  return (
    <footer className="mt-16 bg-primary-dark text-surface">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr]">
          {/* Identitas Sekolah */}
          <div>
            <div className="flex items-center gap-3">
              {siteInfo.logo && (
                <img
                  src={siteInfo.logo}
                  alt={`Logo ${siteInfo.nama}`}
                  className="h-10 w-10 rounded-full object-contain bg-white p-0.5"
                />
              )}
              <p className="text-lg font-extrabold tracking-tight text-white">
                {siteInfo.nama}
              </p>
            </div>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-soft-green/90">
              {siteInfo.deskripsiHero}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-soft-green">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <span>
                NPSN {siteInfo.npsn} · {siteInfo.status} · Akreditasi {siteInfo.akreditasi}
              </span>
            </div>

            <div className="mt-5 space-y-2.5 text-sm text-surface/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{siteInfo.alamat}</span>
              </p>
              <p className="flex items-center gap-2.5 break-all">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <a
                  href={`mailto:${siteInfo.email}`}
                  className="hover:text-white hover:underline"
                >
                  {siteInfo.email}
                </a>
              </p>
            </div>
          </div>

          {/* Tautan Cepat */}
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-accent">
              Jelajahi
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-surface/85 transition-colors hover:text-white hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Media Sosial & Info */}
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-accent">
              Ikuti Kami
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-surface/90">
              {!isEmptyValue(siteInfo.sosialMedia?.instagram) && (
                <li>
                  <span className="font-bold text-white">Instagram:</span>{' '}
                  {instagramUrl ? (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-white/40 underline-offset-2 hover:text-white hover:decoration-white"
                    >
                      <span>@{siteInfo.sosialMedia.instagram}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    `@${siteInfo.sosialMedia.instagram}`
                  )}
                </li>
              )}
              {!isEmptyValue(siteInfo.sosialMedia?.tiktok) && (
                <li>
                  <span className="font-bold text-white">TikTok:</span>{' '}
                  {tiktokUrl ? (
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-white/40 underline-offset-2 hover:text-white hover:decoration-white"
                    >
                      <span>@{siteInfo.sosialMedia.tiktok}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    `@${siteInfo.sosialMedia.tiktok}`
                  )}
                </li>
              )}
              {!isEmptyValue(siteInfo.sosialMedia?.youtube) && (
                <li>
                  <span className="font-bold text-white">YouTube:</span>{' '}
                  {youtubeUrl ? (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-white/40 underline-offset-2 hover:text-white hover:decoration-white"
                    >
                      <span>{siteInfo.sosialMedia.youtube}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    siteInfo.sosialMedia.youtube
                  )}
                </li>
              )}
              {!isEmptyValue(siteInfo.sosialMedia?.facebook) && (
                <li>
                  <span className="font-bold text-white">Facebook:</span>{' '}
                  {siteInfo.sosialMedia.facebook}
                </li>
              )}
            </ul>
            {!isEmptyValue(siteInfo.whatsapp) && (
              <p className="mt-5 text-xs text-soft-green/90">
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold underline decoration-soft-green/50 underline-offset-2 hover:text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>WhatsApp: {formatWhatsAppDisplay(siteInfo.whatsapp)}</span>
                  </a>
                ) : (
                  `WhatsApp: ${formatWhatsAppDisplay(siteInfo.whatsapp)}`
                )}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-6 text-xs text-soft-green/80 sm:flex-row sm:items-center">
          <p>
            © {year} {siteInfo.nama} {siteInfo.kecamatan}. Hak cipta dilindungi.
          </p>
          <p>Berdiri sejak {siteInfo.tahunBerdiri}</p>
        </div>
      </div>
    </footer>
  );
}
