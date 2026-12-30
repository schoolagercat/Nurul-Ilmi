import CrudManager from '../../components/admin/CrudManager';
import {
  deleteUser,
  getUsers,
  updateUser,
} from '../../services/authService';
import { ROLE_LABELS, ROLES } from '../../utils/permissions';

export default function AdminUsersPage() {
  return (
    <CrudManager
      title="Kelola Pengguna"
      subtitle="Kelola profil dan peran akun Auth yang dibuat di Supabase Dashboard. Menghapus profil tidak menghapus akun Auth (khusus Super Admin)."
      itemLabel="Pengguna"
      loadItems={getUsers}
      updateItem={updateUser}
      deleteItem={deleteUser}
      allowCreate={false}
      getDefaultValues={() => ({
        nama: '',
        email: '',
        role: ROLES.ADMIN_KONTEN,
        aktif: true,
      })}
      fields={[
        { name: 'nama', label: 'Nama Lengkap', required: true },
        {
          name: 'role',
          label: 'Peran (Role)',
          type: 'select',
          options: [
            { value: ROLES.PENDING, label: ROLE_LABELS[ROLES.PENDING] },
            { value: ROLES.SUPER_ADMIN, label: ROLE_LABELS[ROLES.SUPER_ADMIN] },
            { value: ROLES.ADMIN_KONTEN, label: ROLE_LABELS[ROLES.ADMIN_KONTEN] },
            { value: ROLES.PANITIA_PPDB, label: ROLE_LABELS[ROLES.PANITIA_PPDB] },
          ],
        },
        { name: 'aktif', label: 'Akun Aktif', type: 'checkbox' },
      ]}
      renderItemSummary={(item) => (
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-soft-green px-2.5 py-0.5 text-primary-dark">
              {ROLE_LABELS[item.role] || item.role}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 ${
                item.aktif !== false
                  ? 'bg-fresh/20 text-primary-dark'
                  : 'bg-accent/30 text-primary-dark'
              }`}
            >
              {item.aktif !== false ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>
          <h3 className="mt-1 text-base font-extrabold text-primary-dark">{item.nama}</h3>
          <p className="text-xs text-ink/70">{item.email}</p>
        </div>
      )}
    />
  );
}
