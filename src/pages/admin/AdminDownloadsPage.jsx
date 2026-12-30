import CrudManager from '../../components/admin/CrudManager';
import {
  createDownload,
  deleteDownload,
  getDownloads,
  updateDownload,
} from '../../services/contentService';
import { formatDateId } from '../../utils/helpers';

export default function AdminDownloadsPage() {
  return (
    <CrudManager
      title="Kelola Unduhan"
      subtitle="Tambahkan dokumen, brosur, atau formulir resmi yang dapat diunduh pengunjung."
      itemLabel="Dokumen"
      loadItems={getDownloads}
      createItem={createDownload}
      updateItem={updateDownload}
      deleteItem={deleteDownload}
      getDefaultValues={() => ({
        judul: '',
        kategori: 'PPDB/SPMB',
        format: 'PDF',
        ukuran: '',
        tanggal: new Date().toISOString().slice(0, 10),
        url: '',
      })}
      fields={[
        { name: 'judul', label: 'Nama Dokumen', required: true, fullWidth: true },
        { name: 'kategori', label: 'Kategori', placeholder: 'PPDB/SPMB / Akademik' },
        { name: 'format', label: 'Format File', placeholder: 'PDF / DOCX' },
        { name: 'ukuran', label: 'Ukuran File', placeholder: 'Contoh: 450 KB' },
        { name: 'tanggal', label: 'Tanggal Rilis', type: 'date' },
        {
          name: 'url',
          label: 'Tautan Unduhan (URL)',
          type: 'url',
          fullWidth: true,
          placeholder: 'https://...',
          helper: 'Biarkan kosong jika file belum diunggah.',
        },
      ]}
      renderItemSummary={(item) => (
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-soft-green px-2.5 py-0.5 text-primary-dark">
              {item.kategori || 'Dokumen'}
            </span>
            <span className="rounded-full bg-accent/25 px-2.5 py-0.5 text-primary-dark">
              {item.format || 'PDF'}
            </span>
          </div>
          <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.judul}</h3>
          <p className="text-xs text-ink/65">
            {item.ukuran || 'Ukuran belum diisi'} · {formatDateId(item.tanggal)}
          </p>
        </div>
      )}
    />
  );
}
