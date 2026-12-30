import CrudManager from '../../components/admin/CrudManager';
import {
  createAchievement,
  deleteAchievement,
  getAchievements,
  updateAchievement,
} from '../../services/academicService';

export default function AdminAchievementsPage() {
  return (
    <CrudManager
      title="Kelola Prestasi"
      subtitle="Catat pencapaian akademik maupun non-akademik siswa."
      itemLabel="Prestasi"
      loadItems={getAchievements}
      createItem={createAchievement}
      updateItem={updateAchievement}
      deleteItem={deleteAchievement}
      getDefaultValues={() => ({
        judul: '',
        kategori: 'Akademik',
        tingkat: '',
        tahun: String(new Date().getFullYear()),
        peserta: '',
        penyelenggara: '',
      })}
      fields={[
        { name: 'judul', label: 'Judul / Nama Prestasi', required: true, fullWidth: true },
        {
          name: 'kategori',
          label: 'Kategori',
          type: 'select',
          options: [
            { value: 'Akademik', label: 'Akademik' },
            { value: 'Non-Akademik', label: 'Non-Akademik' },
          ],
        },
        { name: 'tingkat', label: 'Tingkat', placeholder: 'Kecamatan / Kabupaten / Provinsi' },
        { name: 'tahun', label: 'Tahun', placeholder: '2026' },
        { name: 'peserta', label: 'Nama Siswa / Tim' },
        { name: 'penyelenggara', label: 'Penyelenggara', fullWidth: true },
      ]}
      renderItemSummary={(item) => (
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-soft-green px-2.5 py-0.5 text-primary-dark">
              {item.kategori}
            </span>
            {item.tahun && <span className="text-ink/60">{item.tahun}</span>}
          </div>
          <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.judul}</h3>
          <p className="text-xs text-ink/75">
            {item.tingkat || '-'} · {item.peserta || '-'}
          </p>
        </div>
      )}
    />
  );
}
