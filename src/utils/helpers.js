/**
 * Helper deteksi nilai kosong agar halaman publik tidak pernah menampilkan [BELUM DIISI].
 */
export function isEmptyValue(value) {
  if (value === null || value === undefined) return true;
  if (Array.isArray(value)) {
    return value.length === 0 || value.every((item) => isEmptyValue(item));
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' || trimmed.toUpperCase() === '[BELUM DIISI]';
  }
  return false;
}

export function cleanEmptyList(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((item) => !isEmptyValue(item));
}

export function displayOrSoon(value, fallback = 'Segera hadir') {
  return isEmptyValue(value) ? fallback : value;
}

/**
 * Mengubah teks judul menjadi slug URL yang aman.
 */
export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Membuat ID unik ringan untuk penyimpanan lokal.
 */
export function generateId(prefix = 'item') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Memformat tanggal YYYY-MM-DD menjadi format Indonesia singkat.
 */
export function formatDateId(dateStr) {
  if (isEmptyValue(dateStr)) return 'Segera hadir';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Membangun URL WhatsApp wa.me dari nomor telepon.
 */
export function buildWhatsAppUrl(number, message = '') {
  const digits = String(number || '').replace(/\D/g, '');
  if (digits.length < 9) return null;
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Memformat nomor WhatsApp menjadi tampilan lokal 08xx-xxxx-xxxx.
 */
export function formatWhatsAppDisplay(number) {
  const digits = String(number || '').replace(/\D/g, '');
  if (!digits) return '';
  const local = digits.startsWith('62') ? `0${digits.slice(2)}` : digits;
  if (local.length === 12) {
    return `${local.slice(0, 4)}-${local.slice(4, 8)}-${local.slice(8)}`;
  }
  if (local.length === 11) {
    return `${local.slice(0, 4)}-${local.slice(4, 8)}-${local.slice(8)}`;
  }
  return local;
}

/**
 * Membangun URL media sosial resmi dari handle atau URL penuh.
 */
export function buildSocialUrl(platform, value) {
  if (isEmptyValue(value)) return null;
  const raw = String(value).trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  const handle = raw.replace(/^@/, '');
  switch (platform) {
    case 'instagram':
      return `https://www.instagram.com/${handle}/`;
    case 'tiktok':
      return `https://www.tiktok.com/@${handle}`;
    case 'youtube':
      return `https://www.youtube.com/@${handle}`;
    default:
      return null;
  }
}
