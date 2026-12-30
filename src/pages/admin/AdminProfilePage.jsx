import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { ErrorState, LoadingState } from '../../components/ui/StatusState';
import ImageInput from '../../components/admin/ImageInput';
import Toast from '../../components/admin/Toast';
import { getSchoolProfile, saveSchoolProfile } from '../../services/schoolService';
import { useSite } from '../../providers/SiteProvider';

const inputClass =
  'mt-1.5 w-full rounded-2xl border border-primary/20 bg-white px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15';

export default function AdminProfilePage() {
  const { refreshSiteInfo } = useSite();
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState('loading');
  const [saving, setSaving] = useState(false);
  const [newMisi, setNewMisi] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getSchoolProfile();
      setProfile(data);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateProfilField = (key, value) => {
    setProfile((prev) => ({
      ...prev,
      profil: { ...prev.profil, [key]: value },
    }));
  };

  const updateSambutan = (key, value) => {
    setProfile((prev) => ({
      ...prev,
      profil: {
        ...prev.profil,
        sambutanKepalaSekolah: {
          ...prev.profil.sambutanKepalaSekolah,
          [key]: value,
        },
      },
    }));
  };

  const addMisi = () => {
    const clean = newMisi.trim();
    if (!clean) return;
    updateProfilField('misi', [...(profile.profil.misi || []), clean]);
    setNewMisi('');
  };

  const removeMisi = (idx) => {
    updateProfilField(
      'misi',
      (profile.profil.misi || []).filter((_, i) => i !== idx)
    );
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await saveSchoolProfile(profile);
      await refreshSiteInfo();
      setToast({ message: 'Profil sekolah berhasil disimpan dan tampil di halaman publik.', type: 'success' });
    } catch (err) {
      setToast({ message: err?.message || 'Gagal menyimpan profil sekolah.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading') return <LoadingState message="Memuat data profil..." />;
  if (status === 'error') return <ErrorState message="Gagal memuat profil." onRetry={loadData} />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-primary-dark">Profil Sekolah</h1>
          <p className="mt-1 text-sm text-ink/75">
            Isi visi, misi, sejarah, dan sambutan kepala sekolah. Kosongkan jika ingin ditampilkan &ldquo;Segera hadir&rdquo;.
          </p>
        </div>
        <Button type="submit" variant="primary" disabled={saving} className="self-start sm:self-auto">
          <Save className="h-4 w-4" />
          {saving ? 'Menyimpan...' : 'Simpan Profil'}
        </Button>
      </div>

      {/* Visi & Misi */}
      <Card className="space-y-5">
        <h2 className="text-lg font-extrabold text-primary-dark">Visi & Misi</h2>
        <div>
          <label htmlFor="visi" className="text-sm font-bold text-primary-dark">
            Visi Sekolah
          </label>
          <textarea
            id="visi"
            rows={3}
            value={profile.profil?.visi || ''}
            onChange={(e) => updateProfilField('visi', e.target.value)}
            placeholder="Tuliskan visi SD Muhammadiyah Nurul Ilmi Karangdowo..."
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-sm font-bold text-primary-dark">Misi Sekolah</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newMisi}
              onChange={(e) => setNewMisi(e.target.value)}
              placeholder="Tambah poin misi baru..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addMisi();
                }
              }}
              className={`${inputClass} mt-0 flex-1`}
            />
            <Button type="button" variant="soft" size="md" onClick={addMisi}>
              <Plus className="h-4 w-4" />
              Tambah
            </Button>
          </div>

          {(profile.profil?.misi || []).length > 0 && (
            <ul className="mt-3 space-y-2">
              {profile.profil.misi.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-2.5 text-sm"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => removeMisi(idx)}
                    aria-label="Hapus poin misi"
                    className="rounded-full p-1.5 text-primary hover:bg-accent/30 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      {/* Sejarah */}
      <Card>
        <h2 className="text-lg font-extrabold text-primary-dark">Sejarah Singkat</h2>
        <textarea
          rows={5}
          value={profile.profil?.sejarah || ''}
          onChange={(e) => updateProfilField('sejarah', e.target.value)}
          placeholder="Ceritakan sejarah berdirinya sekolah sejak tahun 2014..."
          className={inputClass}
        />
      </Card>

      {/* Sambutan Kepala Sekolah */}
      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-primary-dark">Sambutan Kepala Sekolah</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="nama-kepsek" className="text-sm font-bold text-primary-dark">
              Nama Kepala Sekolah
            </label>
            <input
              id="nama-kepsek"
              type="text"
              value={profile.profil?.sambutanKepalaSekolah?.nama || ''}
              onChange={(e) => updateSambutan('nama', e.target.value)}
              placeholder="Nama lengkap beserta gelar"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="jabatan-kepsek" className="text-sm font-bold text-primary-dark">
              Jabatan
            </label>
            <input
              id="jabatan-kepsek"
              type="text"
              value={profile.profil?.sambutanKepalaSekolah?.jabatan || ''}
              onChange={(e) => updateSambutan('jabatan', e.target.value)}
              placeholder="Kepala Sekolah"
              className={inputClass}
            />
          </div>
        </div>

        <ImageInput
          label="Foto Kepala Sekolah"
          value={profile.profil?.sambutanKepalaSekolah?.foto || null}
          onChange={(val) => updateSambutan('foto', val)}
        />

        <div>
          <label htmlFor="pesan-kepsek" className="text-sm font-bold text-primary-dark">
            Isi Sambutan
          </label>
          <textarea
            id="pesan-kepsek"
            rows={5}
            value={profile.profil?.sambutanKepalaSekolah?.pesan || ''}
            onChange={(e) => updateSambutan('pesan', e.target.value)}
            placeholder="Tuliskan pesan sambutan kepala sekolah..."
            className={inputClass}
          />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
        </Button>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </form>
  );
}
