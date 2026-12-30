import CrudManager from '../../components/admin/CrudManager';
import {
  createExtracurricular,
  deleteExtracurricular,
  getExtracurriculars,
  updateExtracurricular,
} from '../../services/academicService';

export default function AdminExtracurricularsPage() {
  return (
    <CrudManager
      title="Kelola Ekstrakurikuler"
      subtitle="Lengkapi jadwal, pembina, tempat, serta tandai ekstrakurikuler unggulan."
      itemLabel="Ekstrakurikuler"
      loadItems={getExtracurriculars}
      createItem={createExtracurricular}
      updateItem={updateExtracurricular}
      deleteItem={deleteExtracurricular}
      getDefaultValues={() => ({
        nama: '',
        kategori: 'Kegiatan',
        deskripsi: '',
        jadwal: '',
        pembina: '',
        tempat: '',
        unggulan: false,
      })}
      fields={[
        { name: 'nama', label: 'Nama Ekstrakurikuler', required: true },
        { name: 'kategori', label: 'Kategori', placeholder: 'Keagamaan / Seni / Ortom' },
        { name: 'jadwal', label: 'Jadwal Latihan', placeholder: 'Contoh: Jumat, 14.00 WIB' },
        { name: 'pembina', label: 'Pembina / Pelatih' },
        { name: 'tempat', label: 'Tempat Latihan' },
        { name: 'unggulan', label: 'Tandai sebagai Unggulan', type: 'checkbox' },
        { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', rows: 3 },
      ]}
      renderItemSummary={(item) => (
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-soft-green px-2.5 py-0.5 text-primary-dark">
              {item.kategori || 'Kegiatan'}
            </span>
            {item.unggulan && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-ink">
                Unggulan
              </span>
            )}
          </div>
          <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.nama}</h3>
          <p className="text-xs text-ink/75">
            Jadwal: {item.jadwal || 'Belum diisi'} · Pembina: {item.pembina || 'Belum diisi'}
          </p>
        </div>
      )}
    />
  );
}
