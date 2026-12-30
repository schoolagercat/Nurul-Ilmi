import { supabase, isSupabaseConfigured } from './supabaseClient';
import { generateId } from '../utils/helpers';

export function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.'
    );
  }
  return supabase;
}

function unwrap(result) {
  if (result.error) throw result.error;
  return result.data;
}

export async function listRecords(collection) {
  const client = requireSupabase();
  const result = await client
    .from('app_records')
    .select('id, data')
    .eq('collection', collection)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  return unwrap(result).map((row) => ({ ...row.data, id: row.id }));
}

export async function getRecord(collection, id = 'main') {
  const client = requireSupabase();
  const result = await client
    .from('app_records')
    .select('id, data')
    .eq('collection', collection)
    .eq('id', id)
    .maybeSingle();
  const row = unwrap(result);
  return row ? { ...row.data, id: row.id } : null;
}

export async function createRecord(collection, payload, id) {
  const client = requireSupabase();
  const recordId = String(id || payload.id || generateId(collection));
  const result = await client
    .from('app_records')
    .insert({
      collection,
      id: recordId,
      data: { ...payload, id: recordId },
    })
    .select('id, data')
    .single();
  const row = unwrap(result);
  return { ...row.data, id: row.id };
}

export async function submitPublicRecord(collection, payload, id) {
  const client = requireSupabase();
  const recordId = String(id || payload.id || generateId(collection));
  const { error } = await client.from('app_records').insert({
    collection,
    id: recordId,
    data: { ...payload, id: recordId },
  });
  if (error) throw error;
  return recordId;
}

export async function updateRecord(collection, id, payload) {
  const client = requireSupabase();
  const current = await getRecord(collection, id);
  if (!current) throw new Error('Data yang akan diperbarui tidak ditemukan.');
  const result = await client
    .from('app_records')
    .update({ data: { ...current, ...payload, id: String(id) } })
    .eq('collection', collection)
    .eq('id', String(id))
    .select('id, data')
    .single();
  const row = unwrap(result);
  return { ...row.data, id: row.id };
}

export async function deleteRecord(collection, id) {
  const client = requireSupabase();
  const result = await client
    .from('app_records')
    .delete()
    .eq('collection', collection)
    .eq('id', String(id))
    .select('id')
    .maybeSingle();
  const deleted = unwrap(result);
  if (!deleted) throw new Error('Data tidak ditemukan atau tidak dapat dihapus.');
  return { sukses: true };
}

export async function saveRecord(collection, id, data) {
  const client = requireSupabase();
  const result = await client
    .from('app_records')
    .upsert(
      { collection, id, data: { ...data, id } },
      { onConflict: 'collection,id' }
    )
    .select('id, data')
    .single();
  const row = unwrap(result);
  return { ...row.data, id: row.id };
}
