import { schoolInfo } from '../data/schoolData';
import { generateId, isEmptyValue } from '../utils/helpers';
import {
  createRecord,
  deleteRecord,
  getRecord,
  listRecords,
  saveRecord,
  updateRecord,
} from './supabaseService';

export async function getSchoolProfile() {
  const stored = await getRecord('school_profile');
  if (!stored) return structuredClone(schoolInfo);
  const storedProfile = stored.profil || {};
  const storedWelcome = storedProfile.sambutanKepalaSekolah || {};

  return {
    ...schoolInfo,
    ...stored,
    whatsapp: isEmptyValue(stored.whatsapp) ? schoolInfo.whatsapp : stored.whatsapp,
    urlPetaEmbed: isEmptyValue(stored.urlPetaEmbed)
      ? schoolInfo.urlPetaEmbed
      : stored.urlPetaEmbed,
    sosialMedia: {
      ...schoolInfo.sosialMedia,
      ...(stored.sosialMedia || {}),
    },
    profil: {
      ...schoolInfo.profil,
      ...storedProfile,
      sambutanKepalaSekolah: {
        ...schoolInfo.profil.sambutanKepalaSekolah,
        ...storedWelcome,
        nama: isEmptyValue(storedWelcome.nama)
          ? schoolInfo.profil.sambutanKepalaSekolah.nama
          : storedWelcome.nama,
        pesan: isEmptyValue(storedWelcome.pesan)
          ? schoolInfo.profil.sambutanKepalaSekolah.pesan
          : storedWelcome.pesan,
      },
      sejarah: isEmptyValue(storedProfile.sejarah)
        ? schoolInfo.profil.sejarah
        : storedProfile.sejarah,
      visi: isEmptyValue(storedProfile.visi)
        ? schoolInfo.profil.visi
        : storedProfile.visi,
    },
  };
}

export const saveSchoolProfile = (nextProfile) =>
  saveRecord('school_profile', 'main', nextProfile);

// --- Guru & Staf ---
export const getTeachers = () => listRecords('teachers');
export const createTeacher = (payload) =>
  createRecord('teachers', payload, generateId('guru'));
export const updateTeacher = (id, payload) => updateRecord('teachers', id, payload);
export const deleteTeacher = (id) => deleteRecord('teachers', id);

// --- Fasilitas ---
export const getFacilities = () => listRecords('facilities');
export const createFacility = (payload) =>
  createRecord('facilities', payload, generateId('fasilitas'));
export const updateFacility = (id, payload) =>
  updateRecord('facilities', id, payload);
export const deleteFacility = (id) => deleteRecord('facilities', id);
