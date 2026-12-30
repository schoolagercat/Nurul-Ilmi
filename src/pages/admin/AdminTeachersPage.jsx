import CrudManager from '../../components/admin/CrudManager';
import {
  createTeacher,
  deleteTeacher,
  getTeachers,
  updateTeacher,
} from '../../services/schoolService';

export default function AdminTeachersPage() {
  return (
    <CrudManager
      title="Kelola Guru dan Staf"
      subtitle="Tambah profil pendidik dan tenaga kependidikan beserta fotonya."
      itemLabel="Guru/Staf"
      loadItems={getTeachers}
      createItem={createTeacher}
      updateItem={updateTeacher}
      deleteItem={deleteTeacher}
      getDefaultValues={() => ({
        nama: '',
        jabatan: '',
        kelompok: 'Guru',
        bidang: '',
        foto: null,
      })}
      fields={[
        { name: 'nama', label: 'Nama Lengkap', required: true },
        { name: 'jabatan', label: 'Jabatan', required: true, placeholder: 'Contoh: Guru Kelas 1' },
        {
          name: 'kelompok',
          label: 'Kelompok',
          type: 'select',
          options: [
            { value: 'Pimpinan', label: 'Pimpinan' },
            { value: 'Guru', label: 'Guru' },
            { value: 'Staf', label: 'Staf' },
          ],
        },
        { name: 'bidang', label: 'Bidang / Mata Pelajaran', placeholder: 'Opsional' },
        { name: 'foto', label: 'Foto Profil', type: 'image' },
      ]}
      renderItemSummary={(item) => (
        <div className="flex items-center gap-3">
          {item.foto && (
            <img
              src={item.foto}
              alt={item.nama}
              className="h-12 w-12 shrink-0 rounded-full object-cover border-2 border-soft-green"
            />
          )}
          <div>
            <span className="inline-flex rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-primary">
              {item.kelompok}
            </span>
            <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.nama}</h3>
            <p className="text-xs text-ink/75">
              {item.jabatan}
              {item.bidang ? ` · ${item.bidang}` : ''}
            </p>
          </div>
        </div>
      )}
    />
  );
}
