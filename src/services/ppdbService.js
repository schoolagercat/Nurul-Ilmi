import { ppdbData } from '../data/ppdbData';
import { generateId } from '../utils/helpers';
import {
  deleteRecord,
  getRecord,
  listRecords,
  saveRecord,
  submitPublicRecord,
  updateRecord,
} from './supabaseService';

export async function getPpdbInfo() {
  const saved = await getRecord('ppdb_info');
  return saved ? { ...ppdbData, ...saved } : structuredClone(ppdbData);
}

export const savePpdbInfo = (nextInfo) =>
  saveRecord('ppdb_info', 'main', nextInfo);

export const getPpdbRegistrations = () => listRecords('registrations');

export async function submitPpdbForm(payload) {
  const kodePendaftaran = `PPDB-${Date.now().toString().slice(-6)}`;
  await submitPublicRecord(
    'registrations',
    {
      ...payload,
      kodePendaftaran,
      status: 'Baru',
      tanggalDaftar: new Date().toISOString().slice(0, 10),
    },
    generateId('pendaftar')
  );
  return {
    sukses: true,
    kodePendaftaran,
    pesan: 'Pendaftaran berhasil disimpan.',
  };
}

export const updatePpdbRegistration = (id, payload) =>
  updateRecord('registrations', id, payload);
export const deletePpdbRegistration = (id) =>
  deleteRecord('registrations', id);
