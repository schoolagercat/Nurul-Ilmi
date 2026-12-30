import { createClient } from '@supabase/supabase-js';
import { achievementsData } from '../src/data/achievementsData.js';
import { extracurricularsData } from '../src/data/extracurricularsData.js';
import { facilitiesData } from '../src/data/facilitiesData.js';
import { galleryData } from '../src/data/galleryData.js';
import { newsData } from '../src/data/newsData.js';
import { ppdbData } from '../src/data/ppdbData.js';
import { programsData } from '../src/data/programsData.js';
import { schoolInfo } from '../src/data/schoolData.js';
import { teachersData } from '../src/data/teachersData.js';
import { downloadsData } from '../src/data/downloadsData.js';

const url = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!url || !serviceRoleKey) {
  throw new Error('Set VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY sebelum menjalankan seed.');
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const seedCollections = [
  ['school_profile', [schoolInfo]],
  ['ppdb_info', [ppdbData]],
  ['teachers', teachersData],
  ['facilities', facilitiesData],
  ['programs', programsData],
  ['extracurriculars', extracurricularsData],
  ['achievements', achievementsData],
  ['news', newsData],
  ['gallery', galleryData],
  ['downloads', downloadsData],
];

for (const [collection, records] of seedCollections) {
  if (records.length === 0) continue;

  const { count, error: countError } = await supabase
    .from('app_records')
    .select('id', { count: 'exact', head: true })
    .eq('collection', collection);
  if (countError) throw countError;
  if (count > 0) {
    console.log(`Lewati ${collection}: sudah berisi ${count} record.`);
    continue;
  }

  const rows = records.map((data, index) => {
    const id = collection === 'school_profile' || collection === 'ppdb_info'
      ? 'main'
      : String(data.id || `${collection}-${index + 1}`);
    return { collection, id, data: { ...data, id }, sort_order: index };
  });
  const { error } = await supabase
    .from('app_records')
    .upsert(rows, { onConflict: 'collection,id' });
  if (error) throw error;
  console.log(`Seed ${collection}: ${rows.length} record.`);
}
