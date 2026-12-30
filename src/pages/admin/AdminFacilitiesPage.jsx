import CrudManager from '../../components/admin/CrudManager';
import {
  createFacility,
  deleteFacility,
  getFacilities,
  updateFacility,
} from '../../services/schoolService';

export default function AdminFacilitiesPage() {
  return (
    <CrudManager
      title="Kelola Fasilitas"
      subtitle="Tambahkan sarana dan prasarana sekolah beserta foto dan kondisinya."
      itemLabel="Fasilitas"
      loadItems={getFacilities}
      createItem={createFacility}
      updateItem={updateFacility}
      deleteItem={deleteFacility}
      getDefaultValues={() => ({
        nama: '',
        kategori: 'Ruang Belajar',
        deskripsi: '',
        kondisi: 'Baik',
        foto: null,
      })}
      fields={[
        { name: 'nama', label: 'Nama Fasilitas', required: true },
        {
          name: 'kategori',
          label: 'Kategori',
          placeholder: 'Ruang Belajar / Ibadah / Olahraga',
        },
        { name: 'kondisi', label: 'Kondisi', placeholder: 'Contoh: Baik' },
        { name: 'foto', label: 'Foto Fasilitas', type: 'image' },
        { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', rows: 3 },
      ]}
      renderItemSummary={(item) => (
        <div className="flex items-start gap-3">
          {item.foto && (
            <img
              src={item.foto}
              alt={item.nama}
              className="h-14 w-16 shrink-0 rounded-xl object-cover border border-primary/10"
            />
          )}
          <div>
            <span className="inline-flex rounded-full bg-soft-green px-2.5 py-0.5 text-[11px] font-bold text-primary-dark">
              {item.kategori || 'Fasilitas'}
            </span>
            <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.nama}</h3>
            <p className="text-xs text-ink/75">
              {item.deskripsi || 'Tanpa deskripsi'}
            </p>
          </div>
        </div>
      )}
    />
  );
}
