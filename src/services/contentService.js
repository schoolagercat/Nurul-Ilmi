import { generateId, slugify } from '../utils/helpers';
import {
  createRecord,
  deleteRecord,
  getRecord,
  listRecords,
  updateRecord,
} from './supabaseService';

// --- Berita ---
export const getNewsList = () => listRecords('news');

export async function getNewsBySlug(slug) {
  const news = await getNewsList();
  return news.find((item) => item.slug === slug) || null;
}

export async function createNews(payload) {
  const baseSlug = slugify(payload.slug || payload.judul) || generateId('berita');
  const existing = await getNewsBySlug(baseSlug);
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  return createRecord('news', { ...payload, slug }, generateId('berita'));
}

export async function updateNews(id, payload) {
  const current = await getRecord('news', id);
  const slug = slugify(payload.slug || payload.judul) || current?.slug;
  return updateRecord('news', id, { ...payload, slug });
}

export const deleteNews = (id) => deleteRecord('news', id);

// --- Galeri ---
export const getGalleryItems = () => listRecords('gallery');
export const createGalleryItem = (payload) =>
  createRecord('gallery', payload, generateId('galeri'));
export const updateGalleryItem = (id, payload) =>
  updateRecord('gallery', id, payload);
export const deleteGalleryItem = (id) => deleteRecord('gallery', id);

// --- Unduhan ---
export const getDownloads = () => listRecords('downloads');
export const createDownload = (payload) =>
  createRecord('downloads', payload, generateId('unduhan'));
export const updateDownload = (id, payload) =>
  updateRecord('downloads', id, payload);
export const deleteDownload = (id) => deleteRecord('downloads', id);
