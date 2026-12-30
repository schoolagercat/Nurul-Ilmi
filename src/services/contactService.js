import { generateId } from '../utils/helpers';
import {
  deleteRecord,
  listRecords,
  submitPublicRecord,
  updateRecord,
} from './supabaseService';

export const getContactMessages = () => listRecords('contact_messages');

export async function submitContactForm(payload) {
  await submitPublicRecord(
    'contact_messages',
    {
      ...payload,
      dibaca: false,
      tanggalKirim: new Date().toISOString().slice(0, 10),
    },
    generateId('pesan')
  );
  return { sukses: true, pesan: 'Pesan berhasil dikirim.' };
}

export const markMessageRead = (id, dibaca = true) =>
  updateRecord('contact_messages', id, { dibaca });

export const deleteContactMessage = (id) =>
  deleteRecord('contact_messages', id);
