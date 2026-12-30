import CrudManager from '../../components/admin/CrudManager';
import {
  createGalleryItem,
  deleteGalleryItem,
  getGalleryItems,
  updateGalleryItem,
} from '../../services/contentService';
import { formatDateId } from '../../utils/helpers';

export default function AdminGalleryPage() {
  return (
    <CrudManager
      title="Kelola Galeri"
      subtitle="Unggah dokumentasi foto kegiatan belajar, ekstrakurikuler, dan lingkungan sekolah."
      itemLabel="Foto Galeri"
      loadItems={getGalleryItems}
      createItem={createGalleryItem}
      updateItem={updateGalleryItem}
      deleteItem={deleteGalleryItem}
      getDefaultValues={() => ({
        judul: '',
        kategori: 'Kegiatan Belajar',
        tanggal: new Date().toISOString().slice(0, 10),
        keterangan: '',
        gambar: null,
      })}
      fields={[
        { name: 'judul', label: 'Judul Foto', required: true },
        { name: 'kategori', label: 'Kategori', placeholder: 'Kegiatan Belajar / Ekstrakurikuler' },
        { name: 'tanggal', label: 'Tanggal', type: 'date' },
        { name: 'gambar', label: 'Foto Kegiatan', type: 'image' },
        { name: 'keterangan', label: 'Keterangan', type: 'textarea', rows: 2 },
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
          <div>
            <span className="inline-flex rounded-full bg-soft-green px-2.5 py-0.5 text-[11px] font-bold text-primary-dark">
              {item.kategori || 'Galeri'}
            </span>
            <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.judul}</h3>
            <p className="text-xs text-ink/65">{formatDateId(item.tanggal)}</p>
          </div>
        </div>
      )}
    />
  );
}
