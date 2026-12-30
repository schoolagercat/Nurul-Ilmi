import { getSchoolProfile, getTeachers, getFacilities } from './schoolService';
import { getPrograms, getExtracurriculars, getAchievements } from './academicService';
import { getNewsList, getGalleryItems, getDownloads } from './contentService';
import { getPpdbInfo, getPpdbRegistrations } from './ppdbService';
import { getContactMessages } from './contactService';
import { getUsers } from './authService';
import { isEmptyValue } from '../utils/helpers';
import { hasPermission } from '../utils/permissions';

export async function getDashboardSummary(role) {
  const [
    profile,
    teachers,
    facilities,
    programs,
    extracurriculars,
    achievements,
    news,
    gallery,
    downloads,
    ppdbInfo,
    registrations,
    messages,
    users,
  ] = await Promise.all([
    getSchoolProfile(),
    getTeachers(),
    getFacilities(),
    getPrograms(),
    getExtracurriculars(),
    getAchievements(),
    getNewsList(),
    getGalleryItems(),
    getDownloads(),
    getPpdbInfo(),
    hasPermission(role, 'pendaftar') ? getPpdbRegistrations() : Promise.resolve([]),
    hasPermission(role, 'pesan') ? getContactMessages() : Promise.resolve([]),
    hasPermission(role, 'pengguna') ? getUsers() : Promise.resolve([]),
  ]);

  const missingItems = [];

  if (hasPermission(role, 'pengaturan')) {
    if (isEmptyValue(profile?.logo)) {
      missingItems.push({ label: 'Logo Sekolah', kategori: 'Pengaturan Situs', to: '/admin/pengaturan' });
    }
    if (isEmptyValue(profile?.whatsapp)) {
      missingItems.push({ label: 'Nomor WhatsApp', kategori: 'Pengaturan Situs', to: '/admin/pengaturan' });
    }
    if (isEmptyValue(profile?.telepon)) {
      missingItems.push({ label: 'Nomor Telepon', kategori: 'Pengaturan Situs', to: '/admin/pengaturan' });
    }
    if (isEmptyValue(profile?.jamOperasional)) {
      missingItems.push({ label: 'Jam Operasional', kategori: 'Pengaturan Situs', to: '/admin/pengaturan' });
    }
    if (isEmptyValue(profile?.koordinatPeta) && isEmptyValue(profile?.urlPetaEmbed)) {
      missingItems.push({ label: 'Lokasi / Peta Sekolah', kategori: 'Pengaturan Situs', to: '/admin/pengaturan' });
    }
  }

  if (hasPermission(role, 'profil')) {
    if (isEmptyValue(profile?.profil?.visi)) {
      missingItems.push({ label: 'Visi Sekolah', kategori: 'Profil', to: '/admin/profil' });
    }
    if (isEmptyValue(profile?.profil?.misi)) {
      missingItems.push({ label: 'Misi Sekolah', kategori: 'Profil', to: '/admin/profil' });
    }
    if (isEmptyValue(profile?.profil?.sejarah)) {
      missingItems.push({ label: 'Sejarah Sekolah', kategori: 'Profil', to: '/admin/profil' });
    }
    if (isEmptyValue(profile?.profil?.sambutanKepalaSekolah?.nama)) {
      missingItems.push({ label: 'Nama Kepala Sekolah', kategori: 'Profil', to: '/admin/profil' });
    }
    if (isEmptyValue(profile?.profil?.sambutanKepalaSekolah?.pesan)) {
      missingItems.push({ label: 'Pesan Sambutan Kepala Sekolah', kategori: 'Profil', to: '/admin/profil' });
    }
  }

  if (hasPermission(role, 'guru') && teachers.length === 0) {
    missingItems.push({ label: 'Data Guru dan Staf belum ditambahkan', kategori: 'Guru & Staf', to: '/admin/guru-staf' });
  }
  if (hasPermission(role, 'fasilitas') && facilities.length === 0) {
    missingItems.push({ label: 'Data Fasilitas belum ditambahkan', kategori: 'Fasilitas', to: '/admin/fasilitas' });
  }
  if (hasPermission(role, 'prestasi') && achievements.length === 0) {
    missingItems.push({ label: 'Data Prestasi belum ditambahkan', kategori: 'Prestasi', to: '/admin/prestasi' });
  }
  if (hasPermission(role, 'berita') && news.length === 0) {
    missingItems.push({ label: 'Belum ada Berita & Pengumuman', kategori: 'Berita', to: '/admin/berita' });
  }
  if (hasPermission(role, 'galeri') && gallery.length === 0) {
    missingItems.push({ label: 'Belum ada Foto Galeri', kategori: 'Galeri', to: '/admin/galeri' });
  }
  if (hasPermission(role, 'unduhan') && downloads.length === 0) {
    missingItems.push({ label: 'Belum ada Dokumen Unduhan', kategori: 'Unduhan', to: '/admin/unduhan' });
  }

  if (hasPermission(role, 'ekstrakurikuler')) {
    const emptyEkskul = extracurriculars.filter(
      (item) => isEmptyValue(item.jadwal) || isEmptyValue(item.pembina)
    ).length;
    if (emptyEkskul > 0) {
      missingItems.push({
        label: `Detail jadwal/pembina pada ${emptyEkskul} ekstrakurikuler masih kosong`,
        kategori: 'Ekstrakurikuler',
        to: '/admin/ekstrakurikuler',
      });
    }
  }

  if (hasPermission(role, 'ppdb')) {
    if (isEmptyValue(ppdbInfo?.tahunAjaran)) {
      missingItems.push({ label: 'Tahun Ajaran PPDB', kategori: 'Info PPDB', to: '/admin/ppdb' });
    }
    if (isEmptyValue(ppdbInfo?.statusPendaftaran)) {
      missingItems.push({ label: 'Status Pendaftaran PPDB', kategori: 'Info PPDB', to: '/admin/ppdb' });
    }
    if (isEmptyValue(ppdbInfo?.biayaPendaftaran)) {
      missingItems.push({ label: 'Biaya Pendaftaran PPDB', kategori: 'Info PPDB', to: '/admin/ppdb' });
    }
    if (!Array.isArray(ppdbInfo?.jadwalPenting) || ppdbInfo.jadwalPenting.length === 0) {
      missingItems.push({ label: 'Jadwal Penting PPDB', kategori: 'Info PPDB', to: '/admin/ppdb' });
    }
    if (isEmptyValue(ppdbInfo?.persyaratan)) {
      missingItems.push({ label: 'Persyaratan PPDB', kategori: 'Info PPDB', to: '/admin/ppdb' });
    }
    if (!Array.isArray(ppdbInfo?.alurPendaftaran) || ppdbInfo.alurPendaftaran.length === 0) {
      missingItems.push({ label: 'Alur Pendaftaran PPDB', kategori: 'Info PPDB', to: '/admin/ppdb' });
    }
  }

  return {
    counts: {
      guru: teachers.length,
      fasilitas: facilities.length,
      program: programs.length,
      ekstrakurikuler: extracurriculars.length,
      prestasi: achievements.length,
      berita: news.length,
      galeri: gallery.length,
      unduhan: downloads.length,
      pesan: messages.length,
      pesanBelumDibaca: messages.filter((m) => !m.dibaca).length,
      pendaftar: registrations.length,
      pendaftarBaru: registrations.filter((r) => r.status === 'Baru').length,
      pengguna: users.length,
    },
    missingItems,
  };
}
