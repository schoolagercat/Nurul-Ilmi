import CrudManager from '../../components/admin/CrudManager';
import {
  createNews,
  deleteNews,
  getNewsList,
  updateNews,
} from '../../services/contentService';
import { formatDateId } from '../../utils/helpers';

export default function AdminNewsPage() {
  return (
    <CrudManager
      title="Kelola Berita & Pengumuman"
      subtitle="Tambah, ubah, atau hapus artikel berita yang tampil di halaman Berita dan Beranda."
      itemLabel="Berita"
      loadItems={getNewsList}
      createItem={createNews}
      updateItem={updateNews}
      deleteItem={deleteNews}
      getDefaultValues={() => ({
        judul: '',
        slug: '',
        kategori: 'Informasi',
        tanggal: new Date().toISOString().slice(0, 10),
        penulis: '',
        ringkasan: '',
        isiText: '',
        gambar: null,
      })}
      transformForEdit={(item) => ({
        ...item,
        isiText: Array.isArray(item.isi) ? item.isi.join('\n\n') : item.isi || '',
      })}
      transformBeforeSave={(values) => {
        const paragraphs = String(values.isiText || '')
          .split(/\n{2,}|\n/)
          .map((p) => p.trim())
          .filter(Boolean);
        const { isiText: _ignore, ...rest } = values;
        return { ...rest, isi: paragraphs };
      }}
      fields={[
        { name: 'judul', label: 'Judul Berita', required: true, fullWidth: true },
        {
          name: 'slug',
          label: 'Slug URL (Opsional)',
          placeholder: 'otomatis dari judul jika dikosongkan',
        },
        {
          name: 'kategori',
          label: 'Kategori',
          type: 'select',
          options: [
            { value: 'Informasi', label: 'Informasi' },
            { value: 'Kegiatan', label: 'Kegiatan' },
            { value: 'Pengumuman', label: 'Pengumuman' },
            { value: 'Prestasi', label: 'Prestasi' },
          ],
        },
        { name: 'tanggal', label: 'Tanggal Terbit', type: 'date' },
        { name: 'penulis', label: 'Penulis', placeholder: 'Contoh: Humas Sekolah' },
        { name: 'gambar', label: 'Gambar Sampul Berita', type: 'image' },
        { name: 'ringkasan', label: 'Ringkasan Singkat', type: 'textarea', rows: 2, required: true },
        {
          name: 'isiText',
          label: 'Isi Lengkap Berita',
          type: 'textarea',
          rows: 6,
          placeholder: 'Pisahkan antar paragraf dengan baris baru.',
        },
      ]}
      renderItemSummary={(item) => (
        <div className="flex items-start gap-3">
          {item.gambar && (
            <img
              src={item.gambar}
              alt={item.judul}
              className="h-14 w-16 shrink-0 rounded-xl object-cover border border-primary/10"
            />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-soft-green px-2.5 py-0.5 text-primary-dark">
                {item.kategori}
              </span>
              <span className="text-ink/60">{formatDateId(item.tanggal)}</span>
            </div>
            <h3 className="mt-1 truncate text-base font-extrabold text-primary-dark">
              {item.judul}
            </h3>
            <p className="truncate text-xs text-ink/70">{item.ringkasan}</p>
          </div>
        </div>
      )}
    />
  );
}
