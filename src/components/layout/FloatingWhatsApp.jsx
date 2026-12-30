import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useSite } from '../../providers/SiteProvider';
import { isEmptyValue } from '../../utils/helpers';

export default function FloatingWhatsApp() {
  const { siteInfo } = useSite();
  const [showNotice, setShowNotice] = useState(false);

  const rawNumber = siteInfo.whatsapp || '';
  const digits = rawNumber.replace(/\D/g, '');
  const isConfigured = !isEmptyValue(rawNumber) && digits.length >= 9;
  const waHref = isConfigured
    ? `https://wa.me/${digits}?text=${encodeURIComponent(
        `Assalamu’alaikum, saya ingin bertanya tentang ${siteInfo.nama} ${siteInfo.kecamatan}.`
      )}`
    : null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {showNotice && !isConfigured && (
        <div
          role="status"
          className="w-64 rounded-[18px] bg-white p-4 text-xs leading-relaxed text-ink soft-shadow border border-primary/15"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-bold text-primary-dark">WhatsApp Sekolah</p>
            <button
              type="button"
              onClick={() => setShowNotice(false)}
              aria-label="Tutup pemberitahuan WhatsApp"
              className="rounded-full p-0.5 text-ink/60 hover:bg-surface hover:text-primary cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-ink/80">
            Nomor WhatsApp sekolah segera hadir. Sementara silakan hubungi email{' '}
            <a
              href={`mailto:${siteInfo.email}`}
              className="font-semibold text-primary underline break-all"
            >
              {siteInfo.email}
            </a>
            .
          </p>
        </div>
      )}

      {isConfigured ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Hubungi kami lewat WhatsApp"
          className="inline-flex h-13 w-13 items-center justify-center rounded-full bg-fresh text-white shadow-lg shadow-primary-dark/25 transition-transform duration-200 hover:scale-105 hover:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-fresh/40"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setShowNotice((prev) => !prev)}
          aria-label="Informasi WhatsApp sekolah"
          className="inline-flex h-13 w-13 items-center justify-center rounded-full bg-fresh text-white shadow-lg shadow-primary-dark/25 transition-transform duration-200 hover:scale-105 hover:bg-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-fresh/40 cursor-pointer"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
