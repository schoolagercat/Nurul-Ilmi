import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MessageCircle,
  Send,
  ShieldCheck,
} from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getPpdbInfo, submitPpdbForm } from '../services/ppdbService';
import {
  buildWhatsAppUrl,
  cleanEmptyList,
  displayOrSoon,
  formatWhatsAppDisplay,
  isEmptyValue,
} from '../utils/helpers';

const initialForm = {
  namaCalonSiswa: '',
  jenisKelamin: '',
  tempatLahir: '',
  tanggalLahir: '',
  asalTkRa: '',
  namaOrangTua: '',
  nomorTelepon: '',
  email: '',
  alamat: '',
  catatan: '',
  setujuDataBenar: false,
};

function validateForm(values) {
  const errors = {};
  if (!values.namaCalonSiswa.trim()) errors.namaCalonSiswa = 'Nama lengkap calon siswa wajib diisi.';
  else if (values.namaCalonSiswa.trim().length < 3) errors.namaCalonSiswa = 'Nama minimal terdiri dari 3 karakter.';
  if (!values.jenisKelamin) errors.jenisKelamin = 'Pilih jenis kelamin calon siswa.';
  if (!values.tempatLahir.trim()) errors.tempatLahir = 'Tempat lahir wajib diisi.';
  if (!values.tanggalLahir) errors.tanggalLahir = 'Tanggal lahir wajib diisi.';
  if (!values.namaOrangTua.trim()) errors.namaOrangTua = 'Nama orang tua / wali wajib diisi.';
  const cleanPhone = values.nomorTelepon.replace(/\D/g, '');
  if (!values.nomorTelepon.trim()) errors.nomorTelepon = 'Nomor telepon / WhatsApp wajib diisi.';
  else if (cleanPhone.length < 9 || cleanPhone.length > 15) errors.nomorTelepon = 'Masukkan nomor telepon yang valid (9–15 digit).';
  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Format email tidak valid.';
  }
  if (!values.alamat.trim()) errors.alamat = 'Alamat lengkap wajib diisi.';
  else if (values.alamat.trim().length < 10) errors.alamat = 'Mohon tuliskan alamat lebih lengkap.';
  if (!values.setujuDataBenar) errors.setujuDataBenar = 'Centang pernyataan kebenaran data sebelum mengirim.';
  return errors;
}

const inputBase =
  'mt-1.5 w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:ring-3 transition-colors';

function fieldClass(hasError) {
  return hasError
    ? `${inputBase} border-accent focus:border-primary-dark focus:ring-accent/30`
    : `${inputBase} border-primary/20 focus:border-primary focus:ring-primary/15`;
}

export default function PpdbPage() {
  const [info, setInfo] = useState(null);
  const [infoStatus, setInfoStatus] = useState('loading');

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState('idle');
  const [submitResult, setSubmitResult] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const loadInfo = useCallback(async () => {
    setInfoStatus('loading');
    try {
      const data = await getPpdbInfo();
      setInfo(data || null);
      setInfoStatus('success');
    } catch {
      setInfoStatus('error');
    }
  }, []);

  useEffect(() => {
    loadInfo();
  }, [loadInfo]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitState('idle');
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitState('submitting');

    try {
      const payload = {
        ...form,
        namaCalonSiswa: form.namaCalonSiswa.trim(),
        tempatLahir: form.tempatLahir.trim(),
        asalTkRa: form.asalTkRa.trim(),
        namaOrangTua: form.namaOrangTua.trim(),
        nomorTelepon: form.nomorTelepon.trim(),
        email: form.email.trim(),
        alamat: form.alamat.trim(),
        catatan: form.catatan.trim(),
      };
      const result = await submitPpdbForm(payload);
      setSubmitResult(result);
      setSubmitState('success');
      setForm(initialForm);
    } catch (err) {
      setSubmitError(err?.message || 'Gagal mengirim formulir. Silakan coba lagi.');
      setSubmitState('error');
    }
  };

  const persyaratanList = cleanEmptyList(info?.persyaratan);
  const jadwalList = Array.isArray(info?.jadwalPenting) ? info.jadwalPenting : [];
  const alurList = Array.isArray(info?.alurPendaftaran) ? info.alurPendaftaran : [];
  const kontakPanitia = Array.isArray(info?.kontakPanitia)
    ? info.kontakPanitia
    : info?.kontakPanitia?.nama
      ? [info.kontakPanitia]
      : [];

  return (
    <div>
      <OrganicPageHeader
        title="PPDB / SPMB"
        subtitle="Informasi Penerimaan Peserta Didik Baru / Sistem Penerimaan Murid Baru SD Muhammadiyah Nurul Ilmi Karangdowo."
        badge="Tahun Ajaran 2027/2028"
        breadcrumbs={[{ label: 'PPDB / SPMB' }]}
      />

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:px-8">
        {infoStatus === 'loading' && <LoadingState message="Memuat informasi PPDB..." />}
        {infoStatus === 'error' && (
          <ErrorState message="Informasi PPDB gagal dimuat." onRetry={loadInfo} />
        )}
        {infoStatus === 'success' && !info && (
          <EmptyState
            title="Informasi PPDB segera hadir"
            message="Jadwal, syarat, dan biaya pendaftaran sedang disiapkan."
          />
        )}

        {infoStatus === 'success' && info && (
          <div className="mb-10 space-y-6">
            <dl className="grid grid-cols-2 divide-y divide-primary/12 border-y border-primary/15 py-3 text-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="py-2 sm:px-4 sm:first:pl-0">
                <dt className="text-xs font-semibold text-ink/65">Tahun Ajaran</dt>
                <dd className="mt-0.5 text-base font-extrabold text-primary-dark">
                  {displayOrSoon(info.tahunAjaran)}
                </dd>
              </div>
              <div className="py-2 pl-4 sm:px-4">
                <dt className="text-xs font-semibold text-ink/65">Status</dt>
                <dd className="mt-0.5 text-base font-extrabold text-primary-dark">
                  {displayOrSoon(info.statusPendaftaran)}
                </dd>
              </div>
              <div className="py-2 sm:px-4">
                <dt className="text-xs font-semibold text-ink/65">Kuota</dt>
                <dd className="mt-0.5 text-base font-extrabold text-primary-dark">
                  {displayOrSoon(info.kuota)}
                </dd>
              </div>
              <div className="py-2 pl-4 sm:px-4">
                <dt className="text-xs font-semibold text-ink/65">Biaya Pendaftaran</dt>
                <dd className="mt-0.5 text-base font-extrabold text-primary-dark">
                  {displayOrSoon(info.biayaPendaftaran)}
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-dark">
                  <CalendarDays className="h-5 w-5 text-primary" />
                  Jadwal Penting
                </h2>
                {jadwalList.length > 0 ? (
                  <ul className="mt-4 divide-y divide-primary/10 text-sm">
                    {jadwalList.map((row, idx) => (
                      <li
                        key={`${row.tahap}-${idx}`}
                        className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                      >
                        <span className="font-semibold text-ink">{row.tahap}</span>
                        <span className="font-bold text-primary">
                          {displayOrSoon(row.tanggal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-ink/75">
                    Jadwal penting segera hadir.
                  </p>
                )}
              </Card>

              <Card>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-dark">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  Persyaratan & Alur
                </h2>
                <div className="mt-4 space-y-4 text-sm">
                  <div>
                    <p className="font-bold text-primary">Persyaratan:</p>
                    {persyaratanList.length > 0 ? (
                      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-ink/85">
                        {persyaratanList.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-ink/75">Segera hadir.</p>
                    )}
                  </div>

                  <div className="space-y-2 border-t border-primary/10 pt-3">
                    <p className="font-bold text-primary">Alur Pendaftaran:</p>
                    {alurList.length > 0 ? (
                      alurList.map((step, idx) => (
                        <div key={`${step.judul}-${idx}`} className="flex items-start gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft-green text-xs font-extrabold text-primary-dark">
                            {step.langkah || idx + 1}
                          </span>
                          <div>
                            <p className="font-bold text-primary-dark">{step.judul}</p>
                            {!isEmptyValue(step.deskripsi) && (
                              <p className="text-xs text-ink/75">{step.deskripsi}</p>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-ink/75">Segera hadir.</p>
                    )}
                  </div>
                </div>
              </Card>
            </div>
            {kontakPanitia.length > 0 && (
              <Card>
                <h2 className="text-lg font-extrabold text-primary-dark">
                  Kontak Panitia PPDB
                </h2>
                <p className="mt-1 text-sm text-ink/75">
                  Hubungi panitia untuk informasi dan pendaftaran.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {kontakPanitia.map((kontak) => {
                    const url = buildWhatsAppUrl(kontak.whatsapp);
                    return (
                      <a
                        key={kontak.whatsapp}
                        href={url || undefined}
                        target={url ? '_blank' : undefined}
                        rel={url ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-2 rounded-full bg-soft-green px-4 py-2 text-sm font-bold text-primary-dark hover:bg-[#c8e7a8]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        {kontak.nama}: {formatWhatsAppDisplay(kontak.whatsapp)}
                      </a>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Formulir Pendaftaran */}
        <Card className="p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-primary-dark sm:text-2xl">
                Formulir Pendaftaran PPDB / SPMB
              </h2>
              <p className="mt-1 text-sm text-ink/75">
                Lengkapi data di bawah ini. Dalam mode simulasi, data tersimpan ke menu Data Pendaftar di panel admin.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-primary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Validasi Browser
            </span>
          </div>

          {submitState === 'success' && submitResult && (
            <div
              role="status"
              className="mt-6 rounded-[20px] border border-fresh/40 bg-soft-green/65 p-5 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="text-base font-extrabold text-primary-dark">
                    Pendaftaran Berhasil Dikirim
                  </h3>
                  <p className="mt-1 text-sm text-ink/85">{submitResult.pesan}</p>
                  {submitResult.kodePendaftaran && (
                    <p className="mt-2 inline-flex rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-primary">
                      Kode Pendaftaran: {submitResult.kodePendaftaran}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {submitState === 'error' && submitError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-[20px] border border-accent bg-accent/20 p-4 text-sm text-primary-dark"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="font-semibold">{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="namaCalonSiswa" className="text-sm font-bold text-primary-dark">
                  Nama Lengkap Calon Siswa <span className="text-primary">*</span>
                </label>
                <input
                  id="namaCalonSiswa"
                  name="namaCalonSiswa"
                  type="text"
                  value={form.namaCalonSiswa}
                  onChange={handleChange}
                  placeholder="Contoh: Ahmad Fauzan"
                  aria-invalid={Boolean(errors.namaCalonSiswa)}
                  className={fieldClass(errors.namaCalonSiswa)}
                />
                {errors.namaCalonSiswa && (
                  <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                    ⚠ {errors.namaCalonSiswa}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="jenisKelamin" className="text-sm font-bold text-primary-dark">
                  Jenis Kelamin <span className="text-primary">*</span>
                </label>
                <select
                  id="jenisKelamin"
                  name="jenisKelamin"
                  value={form.jenisKelamin}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.jenisKelamin)}
                  className={fieldClass(errors.jenisKelamin)}
                >
                  <option value="">-- Pilih Jenis Kelamin --</option>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
                {errors.jenisKelamin && (
                  <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                    ⚠ {errors.jenisKelamin}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tempatLahir" className="text-sm font-bold text-primary-dark">
                  Tempat Lahir <span className="text-primary">*</span>
                </label>
                <input
                  id="tempatLahir"
                  name="tempatLahir"
                  type="text"
                  value={form.tempatLahir}
                  onChange={handleChange}
                  placeholder="Contoh: Klaten"
                  aria-invalid={Boolean(errors.tempatLahir)}
                  className={fieldClass(errors.tempatLahir)}
                />
                {errors.tempatLahir && (
                  <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                    ⚠ {errors.tempatLahir}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tanggalLahir" className="text-sm font-bold text-primary-dark">
                  Tanggal Lahir <span className="text-primary">*</span>
                </label>
                <input
                  id="tanggalLahir"
                  name="tanggalLahir"
                  type="date"
                  value={form.tanggalLahir}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.tanggalLahir)}
                  className={fieldClass(errors.tanggalLahir)}
                />
                {errors.tanggalLahir && (
                  <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                    ⚠ {errors.tanggalLahir}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="asalTkRa" className="text-sm font-bold text-primary-dark">
                  Asal TK / RA (Opsional)
                </label>
                <input
                  id="asalTkRa"
                  name="asalTkRa"
                  type="text"
                  value={form.asalTkRa}
                  onChange={handleChange}
                  placeholder="Nama TK / RA sebelumnya"
                  className={fieldClass(false)}
                />
              </div>

              <div>
                <label htmlFor="namaOrangTua" className="text-sm font-bold text-primary-dark">
                  Nama Orang Tua / Wali <span className="text-primary">*</span>
                </label>
                <input
                  id="namaOrangTua"
                  name="namaOrangTua"
                  type="text"
                  value={form.namaOrangTua}
                  onChange={handleChange}
                  placeholder="Nama lengkap orang tua / wali"
                  aria-invalid={Boolean(errors.namaOrangTua)}
                  className={fieldClass(errors.namaOrangTua)}
                />
                {errors.namaOrangTua && (
                  <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                    ⚠ {errors.namaOrangTua}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="nomorTelepon" className="text-sm font-bold text-primary-dark">
                  Nomor Telepon / WhatsApp <span className="text-primary">*</span>
                </label>
                <input
                  id="nomorTelepon"
                  name="nomorTelepon"
                  type="tel"
                  value={form.nomorTelepon}
                  onChange={handleChange}
                  placeholder="Contoh: 081234567890"
                  aria-invalid={Boolean(errors.nomorTelepon)}
                  className={fieldClass(errors.nomorTelepon)}
                />
                {errors.nomorTelepon && (
                  <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                    ⚠ {errors.nomorTelepon}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="text-sm font-bold text-primary-dark">
                  Email (Opsional)
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@contoh.com"
                  aria-invalid={Boolean(errors.email)}
                  className={fieldClass(errors.email)}
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                    ⚠ {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="alamat" className="text-sm font-bold text-primary-dark">
                Alamat Lengkap <span className="text-primary">*</span>
              </label>
              <textarea
                id="alamat"
                name="alamat"
                rows={3}
                value={form.alamat}
                onChange={handleChange}
                placeholder="Dusun, RT/RW, Desa, Kecamatan, Kabupaten"
                aria-invalid={Boolean(errors.alamat)}
                className={fieldClass(errors.alamat)}
              />
              {errors.alamat && (
                <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                  ⚠ {errors.alamat}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="catatan" className="text-sm font-bold text-primary-dark">
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                id="catatan"
                name="catatan"
                rows={2}
                value={form.catatan}
                onChange={handleChange}
                placeholder="Pertanyaan atau informasi tambahan untuk panitia"
                className={fieldClass(false)}
              />
            </div>

            <div>
              <label className="flex items-start gap-2.5 text-sm text-ink/90 cursor-pointer">
                <input
                  type="checkbox"
                  name="setujuDataBenar"
                  checked={form.setujuDataBenar}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 rounded accent-primary"
                />
                <span>
                  Saya menyatakan data yang diisi di atas adalah benar untuk keperluan pendaftaran awal.
                </span>
              </label>
              {errors.setujuDataBenar && (
                <p className="mt-1.5 text-xs font-semibold text-primary-dark">
                  ⚠ {errors.setujuDataBenar}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitState === 'submitting'}
              >
                {submitState === 'submitting' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mengirim Data...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Kirim Pendaftaran
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      </section>
    </div>
  );
}
