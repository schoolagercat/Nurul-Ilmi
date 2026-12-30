import { ROLE_LABELS, ROLES } from '../utils/permissions';
import { requireSupabase } from './supabaseService';

async function getProfile(user) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('id, email, nama, role, aktif, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (
    !data
    || data.aktif !== true
    || data.role === ROLES.PENDING
    || !Object.hasOwn(ROLE_LABELS, data.role)
  ) {
    await client.auth.signOut();
    throw new Error('Akun belum diaktifkan atau belum diberi peran oleh administrator.');
  }

  return {
    id: data.id,
    nama: data.nama || user.user_metadata?.nama || user.email,
    email: data.email || user.email,
    role: data.role,
    roleLabel: ROLE_LABELS[data.role] || data.role,
    aktif: data.aktif,
    dibuatPada: data.created_at?.slice(0, 10),
  };
}

export async function loginWithCredentials({ email, password }) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: String(email || '').trim(),
    password,
  });
  if (error) throw error;
  return getProfile(data.user);
}

export async function restoreSupabaseSession() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (!data.session) return null;
  return getProfile(data.session.user);
}

export async function getSupabaseProfile(user) {
  return getProfile(user);
}

export async function logoutSession() {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

// Pengelolaan akun hanya mengubah profil/role; akun autentikasi dibuat di Supabase Auth.
export async function getUsers() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('id, email, nama, role, aktif, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data.map((profile) => ({
    id: profile.id,
    email: profile.email,
    nama: profile.nama,
    role: profile.role,
    aktif: profile.aktif,
    dibuatPada: profile.created_at?.slice(0, 10),
  }));
}

export async function updateUser(id, payload) {
  const client = requireSupabase();
  const updates = {};
  if (Object.hasOwn(payload, 'nama')) updates.nama = payload.nama;
  if (Object.hasOwn(payload, 'role')) updates.role = payload.role;
  if (Object.hasOwn(payload, 'aktif')) updates.aktif = payload.aktif;

  const { data, error } = await client
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select('id, email, nama, role, aktif, created_at')
    .single();
  if (error) throw error;
  return {
    id: data.id,
    email: data.email,
    nama: data.nama,
    role: data.role,
    aktif: data.aktif,
    dibuatPada: data.created_at?.slice(0, 10),
  };
}

export async function deleteUser(id) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('profiles')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('Profil tidak ditemukan atau tidak dapat dihapus.');
  return { sukses: true };
}
