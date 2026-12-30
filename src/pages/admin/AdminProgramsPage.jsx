import CrudManager from '../../components/admin/CrudManager';
import {
  createProgram,
  deleteProgram,
  getPrograms,
  updateProgram,
} from '../../services/academicService';

export default function AdminProgramsPage() {
  return (
    <CrudManager
      title="Kelola Program Sekolah"
      subtitle="Atur program unggulan, kurikulum, maupun pembiasaan siswa."
      itemLabel="Program"
      loadItems={getPrograms}
      createItem={createProgram}
      updateItem={updateProgram}
      deleteItem={deleteProgram}
      getDefaultValues={() => ({
        nama: '',
        kategori: 'Program Sekolah',
        sasaran: '',
        deskripsi: '',
        unggulan: false,
      })}
      fields={[
        { name: 'nama', label: 'Nama Program', required: true },
        { name: 'kategori', label: 'Kategori', placeholder: 'Program Unggulan / Pembiasaan' },
        { name: 'sasaran', label: 'Sasaran', placeholder: 'Contoh: Kelas 1–6' },
        { name: 'unggulan', label: 'Tandai sebagai Program Unggulan', type: 'checkbox' },
        { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', rows: 3 },
      ]}
      renderItemSummary={(item) => (
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-soft-green px-2.5 py-0.5 text-primary-dark">
              {item.kategori || 'Program'}
            </span>
            {item.unggulan && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-ink">
                Unggulan
              </span>
            )}
          </div>
          <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.nama}</h3>
          <p className="text-xs text-ink/75">
            {item.deskripsi || 'Deskripsi belum diisi'}
            {item.sasaran ? ` · Sasaran: ${item.sasaran}` : ''}
          </p>
        </div>
      )}
    />
  );
}
