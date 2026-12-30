export const ROLES = {
  PENDING: 'pending',
  SUPER_ADMIN: 'super_admin',
  ADMIN_KONTEN: 'admin_konten',
  PANITIA_PPDB: 'panitia_ppdb',
};

export const ROLE_LABELS = {
  [ROLES.PENDING]: 'Menunggu Aktivasi',
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.ADMIN_KONTEN]: 'Admin Konten',
  [ROLES.PANITIA_PPDB]: 'Panitia PPDB',
};

export const ROLE_DESCRIPTIONS = {
  [ROLES.PENDING]: 'Akun belum diaktifkan oleh administrator.',
  [ROLES.SUPER_ADMIN]: 'Akses penuh ke semua menu konten, PPDB, pengguna, dan pengaturan situs.',
  [ROLES.ADMIN_KONTEN]: 'Mengelola profil, berita, guru, fasilitas, program, ekstrakurikuler, prestasi, galeri, unduhan, dan pesan masuk.',
  [ROLES.PANITIA_PPDB]: 'Mengelola informasi PPDB/SPMB dan data pendaftar.',
};

export const ADMIN_PERMISSIONS = {
  dashboard: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN, ROLES.PANITIA_PPDB],
  profil: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  berita: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  guru: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  fasilitas: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  program: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  ekstrakurikuler: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  prestasi: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  galeri: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  unduhan: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  pesan: [ROLES.SUPER_ADMIN, ROLES.ADMIN_KONTEN],
  ppdb: [ROLES.SUPER_ADMIN, ROLES.PANITIA_PPDB],
  pendaftar: [ROLES.SUPER_ADMIN, ROLES.PANITIA_PPDB],
  pengguna: [ROLES.SUPER_ADMIN],
  pengaturan: [ROLES.SUPER_ADMIN],
};

export function hasPermission(role, permissionKey) {
  if (!role || !ADMIN_PERMISSIONS[permissionKey]) return false;
  return ADMIN_PERMISSIONS[permissionKey].includes(role);
}
