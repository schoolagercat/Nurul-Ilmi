import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { ErrorState, LoadingState } from '../../components/ui/StatusState';
import Toast from '../../components/admin/Toast';
import { getPpdbInfo, savePpdbInfo } from '../../services/ppdbService';

const inputClass =
  'mt-1.5 w-full rounded-2xl border border-primary/20 bg-white px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15';

export default function AdminPpdbPage() {
  const [info, setInfo] = useState(null);
  const [status, setStatus] = useState('loading');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const [newJadwal, setNewJadwal] = useState({ tahap: '', tanggal: '' });
  const [newSyarat, setNewSyarat] = useState('');
  const [newAlur, setNewAlur] = useState({ judul: '', deskripsi: '' });

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getPpdbInfo();
      setInfo(data);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setField = (key, value) => setInfo((prev) => ({ ...prev, [key]: value }));

  const addJadwal = () => {
    if (!newJadwal.tahap.trim()) return;
    setField('jadwalPenting', [
      ...(info.jadwalPenting || []),
      { tahap: newJadwal.tahap.trim(), tanggal: newJadwal.tanggal.trim() },
    ]);
    setNewJadwal({ tahap: '', tanggal: '' });
  };

  const removeJadwal = (idx) => {
    setField(
      'jadwalPenting',
      (info.jadwalPenting || []).filter((_, i) => i !== idx)
    );
  };

  const addSyarat = () => {
    if (!newSyarat.trim()) return;
    setField('persyaratan', [...(info.persyaratan || []), newSyarat.trim()]);
    setNewSyarat('');
  };

  const removeSyarat = (idx) => {
    setField(
      'persyaratan',
      (info.persyaratan || []).filter((_, i) => i !== idx)
    );
  };

  const addAlur = () => {
    if (!newAlur.judul.trim()) return;
    const current = info.alurPendaftaran || [];
    setField('alurPendaftaran', [
      ...current,
      {
        langkah: current.length + 1,
        judul: newAlur.judul.trim(),
        deskripsi: newAlur.deskripsi.trim(),
      },
    ]);
    setNewAlur({ judul: '', deskripsi: '' });
  };

  const removeAlur = (idx) => {
    const next = (info.alurPendaftaran || [])
      .filter((_, i) => i !== idx)
      .map((item, i) => ({ ...item, langkah: i + 1 }));
    setField('alurPendaftaran', next);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await savePpdbInfo(info);
      setToast({
        message: 'Informasi PPDB berhasil disimpan dan tampil di halaman publik.',
        type: 'success',
      });
    } catch (err) {
      setToast({ message: err?.message || 'Gagal menyimpan info PPDB.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading') return <LoadingState message="Memuat info PPDB..." />;
  if (status === 'error') return <ErrorState message="Gagal memuat info PPDB." onRetry={loadData} />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-primary-dark">Info PPDB / SPMB</h1>
          <p className="mt-1 text-sm text-ink/75">
            Atur tahun ajaran, status, kuota, biaya, jadwal, persyaratan, dan alur pendaftaran.
          </p>
        </div>
        <Button type="submit" variant="primary" disabled={saving} className="self-start sm:self-auto">
          <Save className="h-4 w-4" />
          {saving ? 'Menyimpan...' : 'Simpan Info PPDB'}
        </Button>
      </div>

      {/* Ringkasan Utama */}
      <Card className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-bold text-primary-dark">Tahun Ajaran</label>
          <input
            type="text"
            value={info.tahunAjaran || ''}
            onChange={(e) => setField('tahunAjaran', e.target.value)}
            placeholder="Contoh: 2027/2028"
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-bold text-primary-dark">Status Pendaftaran</label>
          <select
            value={info.statusPendaftaran || ''}
            onChange={(e) => setField('statusPendaftaran', e.target.value)}
            className={inputClass}
          >
            <option value="">-- Belum diatur --</option>
            <option value="Dibuka">Dibuka</option>
            <option value="Segera Dibuka">Segera Dibuka</option>
            <option value="Ditutup">Ditutup</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-bold text-primary-dark">Kuota</label>
          <input
            type="text"
            value={info.kuota || ''}
            onChange={(e) => setField('kuota', e.target.value)}
            placeholder="Contoh: 30 Siswa"
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-sm font-bold text-primary-dark">Biaya Pendaftaran</label>
          <input
            type="text"
            value={info.biayaPendaftaran || ''}
            onChange={(e) => setField('biayaPendaftaran', e.target.value)}
            placeholder="Contoh: Gratis / Rp ..."
            className={inputClass}
          />
        </div>
      </Card>

      {/* Jadwal Penting */}
      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-primary-dark">Jadwal Penting</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input
            type="text"
            value={newJadwal.tahap}
            onChange={(e) => setNewJadwal((p) => ({ ...p, tahap: e.target.value }))}
            placeholder="Nama tahap (mis: Gelombang 1)"
            className={`${inputClass} mt-0`}
          />
          <input
            type="text"
            value={newJadwal.tanggal}
            onChange={(e) => setNewJadwal((p) => ({ ...p, tanggal: e.target.value }))}
            placeholder="Rentang tanggal"
            className={`${inputClass} mt-0`}
          />
          <Button type="button" variant="soft" onClick={addJadwal}>
            <Plus className="h-4 w-4" />
            Tambah
          </Button>
        </div>
        {(info.jadwalPenting || []).length > 0 && (
          <ul className="space-y-2">
            {info.jadwalPenting.map((row, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-2.5 text-sm"
              >
                <span>
                  <strong>{row.tahap}</strong> — {row.tanggal || 'Segera hadir'}
                </span>
                <button
                  type="button"
                  onClick={() => removeJadwal(idx)}
                  aria-label="Hapus jadwal"
                  className="rounded-full p-1.5 text-primary hover:bg-accent/30 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Persyaratan */}
      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-primary-dark">Persyaratan Pendaftaran</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newSyarat}
            onChange={(e) => setNewSyarat(e.target.value)}
            placeholder="Contoh: Fotokopi Akta Kelahiran"
            className={`${inputClass} mt-0 flex-1`}
          />
          <Button type="button" variant="soft" onClick={addSyarat}>
            <Plus className="h-4 w-4" />
            Tambah
          </Button>
        </div>
        {(info.persyaratan || []).length > 0 && (
          <ul className="space-y-2">
            {info.persyaratan.map((item, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-2.5 text-sm"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => removeSyarat(idx)}
                  aria-label="Hapus syarat"
                  className="rounded-full p-1.5 text-primary hover:bg-accent/30 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Alur Pendaftaran */}
      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-primary-dark">Alur Pendaftaran</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
          <input
            type="text"
            value={newAlur.judul}
            onChange={(e) => setNewAlur((p) => ({ ...p, judul: e.target.value }))}
            placeholder="Judul langkah (mis: Isi Formulir)"
            className={`${inputClass} mt-0`}
          />
          <input
            type="text"
            value={newAlur.deskripsi}
            onChange={(e) => setNewAlur((p) => ({ ...p, deskripsi: e.target.value }))}
            placeholder="Penjelasan singkat"
            className={`${inputClass} mt-0`}
          />
          <Button type="button" variant="soft" onClick={addAlur}>
            <Plus className="h-4 w-4" />
            Tambah
          </Button>
        </div>
        {(info.alurPendaftaran || []).length > 0 && (
          <ul className="space-y-2">
            {info.alurPendaftaran.map((step, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-2.5 text-sm"
              >
                <span>
                  <strong>{step.langkah}. {step.judul}</strong>
                  {step.deskripsi ? ` — ${step.deskripsi}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => removeAlur(idx)}
                  aria-label="Hapus alur"
                  className="rounded-full p-1.5 text-primary hover:bg-accent/30 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Menyimpan...' : 'Simpan Semua Info PPDB'}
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
