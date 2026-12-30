import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { ErrorState, LoadingState } from '../../components/ui/StatusState';
import ImageInput from '../../components/admin/ImageInput';
import Toast from '../../components/admin/Toast';
import { getSchoolProfile, saveSchoolProfile } from '../../services/schoolService';
import { useSite } from '../../providers/SiteProvider';

const inputClass =
  'mt-1.5 w-full rounded-2xl border border-primary/20 bg-white px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15';

export default function AdminSettingsPage() {
  const { refreshSiteInfo } = useSite();
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState('loading');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getSchoolProfile();
      setSettings(data);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setField = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const setSocial = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      sosialMedia: { ...prev.sosialMedia, [key]: value },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await saveSchoolProfile(settings);
      await refreshSiteInfo();
      setToast({
        message: 'Pengaturan situs berhasil disimpan dan langsung diterapkan.',
        type: 'success',
      });
    } catch (err) {
      setToast({ message: err?.message || 'Gagal menyimpan pengaturan.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading') return <LoadingState message="Memuat pengaturan situs..." />;
  if (status === 'error') return <ErrorState message="Gagal memuat pengaturan." onRetry={loadData} />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-primary-dark">Pengaturan Situs</h1>
          <p className="mt-1 text-sm text-ink/75">
            Atur logo, identitas, nomor WhatsApp, peta lokasi, dan media sosial (khusus Super Admin).
          </p>
        </div>
        <Button type="submit" variant="primary" disabled={saving} className="self-start sm:self-auto">
          <Save className="h-4 w-4" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </Button>
      </div>

      {/* Logo & Identitas */}
      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-primary-dark">Identitas & Hero</h2>
        <ImageInput
          label="Logo Sekolah"
          value={settings.logo || null}
          onChange={(val) => setField('logo', val)}
          maxWidth={400}
          helperText="Tampil di header dan footer. Disarankan gambar persegi transparan."
        />

        <ImageInput
          label="Foto Gedung / Hero Beranda"
          value={settings.fotoGedung || null}
          onChange={(val) => setField('fotoGedung', val)}
          maxWidth={1280}
          helperText="Tampil di bagian hero beranda dan dokumentasi gedung sekolah. Disarankan rasio lanskap 16:10."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-bold text-primary-dark">Nama Sekolah</label>
            <input
              type="text"
              value={settings.nama || ''}
              onChange={(e) => setField('nama', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Nama Singkat</label>
            <input
              type="text"
              value={settings.namaSingkat || ''}
              onChange={(e) => setField('namaSingkat', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Tagline Hero (Pacifico)</label>
            <input
              type="text"
              value={settings.taglineHero || ''}
              onChange={(e) => setField('taglineHero', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">NPSN</label>
            <input
              type="text"
              value={settings.npsn || ''}
              onChange={(e) => setField('npsn', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Akreditasi</label>
            <input
              type="text"
              value={settings.akreditasi || ''}
              onChange={(e) => setField('akreditasi', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Tahun Berdiri</label>
            <input
              type="number"
              value={settings.tahunBerdiri || ''}
              onChange={(e) => setField('tahunBerdiri', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-bold text-primary-dark">Deskripsi Hero</label>
          <textarea
            rows={2}
            value={settings.deskripsiHero || ''}
            onChange={(e) => setField('deskripsiHero', e.target.value)}
            className={inputClass}
          />
        </div>
      </Card>

      {/* Kontak, WhatsApp & Peta */}
      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-primary-dark">Kontak, WhatsApp & Peta</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-bold text-primary-dark">
              Nomor WhatsApp (Format: 628xxxxxxxxxx)
            </label>
            <input
              type="text"
              value={settings.whatsapp || ''}
              onChange={(e) => setField('whatsapp', e.target.value)}
              placeholder="Contoh: 6281234567890"
              className={inputClass}
            />
            <p className="mt-1 text-[11px] text-ink/60">
              Begitu diisi, tombol WhatsApp melayang langsung mengarah ke chat WhatsApp.
            </p>
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Nomor Telepon</label>
            <input
              type="text"
              value={settings.telepon || ''}
              onChange={(e) => setField('telepon', e.target.value)}
              placeholder="Nomor telepon sekolah"
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Email Resmi</label>
            <input
              type="email"
              value={settings.email || ''}
              onChange={(e) => setField('email', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Jam Operasional</label>
            <input
              type="text"
              value={settings.jamOperasional || ''}
              onChange={(e) => setField('jamOperasional', e.target.value)}
              placeholder="Contoh: Senin–Sabtu, 07.00–13.30 WIB"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-bold text-primary-dark">Alamat Lengkap</label>
          <textarea
            rows={2}
            value={settings.alamat || ''}
            onChange={(e) => setField('alamat', e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-bold text-primary-dark">Koordinat Peta</label>
            <input
              type="text"
              value={settings.koordinatPeta || ''}
              onChange={(e) => setField('koordinatPeta', e.target.value)}
              placeholder="Contoh: -7.69..., 110.71..."
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">URL Embed Google Maps (HTTPS)</label>
            <input
              type="url"
              value={settings.urlPetaEmbed || ''}
              onChange={(e) => setField('urlPetaEmbed', e.target.value)}
              placeholder="https://www.google.com/maps/embed?..."
              className={inputClass}
            />
          </div>
        </div>
      </Card>

      {/* Media Sosial */}
      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-primary-dark">Media Sosial</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-bold text-primary-dark">Instagram</label>
            <input
              type="text"
              value={settings.sosialMedia?.instagram || ''}
              onChange={(e) => setSocial('instagram', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">TikTok</label>
            <input
              type="text"
              value={settings.sosialMedia?.tiktok || ''}
              onChange={(e) => setSocial('tiktok', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">YouTube</label>
            <input
              type="text"
              value={settings.sosialMedia?.youtube || ''}
              onChange={(e) => setSocial('youtube', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-primary-dark">Facebook</label>
            <input
              type="text"
              value={settings.sosialMedia?.facebook || ''}
              onChange={(e) => setSocial('facebook', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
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
