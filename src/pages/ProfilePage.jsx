import { useCallback, useEffect, useState } from 'react';
import { Award, Building2, Compass, HeartHandshake, Mail, MapPin, ShieldCheck, Target } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getSchoolProfile } from '../services/schoolService';
import { cleanEmptyList, displayOrSoon, isEmptyValue } from '../utils/helpers';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState('loading');

  const loadProfile = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getSchoolProfile();
      setProfile(data || null);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const misiList = cleanEmptyList(profile?.profil?.misi);
  const sambutan = profile?.profil?.sambutanKepalaSekolah;

  return (
    <div>
      <OrganicPageHeader
        title="Profil Sekolah"
        subtitle="Mengenal identitas resmi, arah pendidikan, dan nilai-nilai SD Muhammadiyah Nurul Ilmi Karangdowo."
        badge={`Berdiri sejak ${profile?.tahunBerdiri || 2014}`}
        breadcrumbs={[{ label: 'Profil' }]}
      />

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:px-8">
        {status === 'loading' && <LoadingState message="Memuat profil sekolah..." />}
        {status === 'error' && (
          <ErrorState message="Profil sekolah gagal dimuat. Silakan coba lagi." onRetry={loadProfile} />
        )}
        {status === 'success' && !profile && (
          <EmptyState
            title="Profil sekolah segera hadir"
            message="Data profil sekolah sedang disiapkan."
          />
        )}

        {status === 'success' && profile && (
          <div className="space-y-8">
            <dl className="grid grid-cols-2 divide-y divide-primary/12 border-y border-primary/15 py-3 text-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="py-2 sm:px-4 sm:first:pl-0">
                <dt className="text-xs font-semibold text-ink/65">NPSN</dt>
                <dd className="mt-0.5 text-lg font-extrabold text-primary-dark">{profile.npsn}</dd>
              </div>
              <div className="py-2 pl-4 sm:px-4">
                <dt className="text-xs font-semibold text-ink/65">Akreditasi</dt>
                <dd className="mt-0.5 text-lg font-extrabold text-primary-dark">{profile.akreditasi}</dd>
              </div>
              <div className="py-2 sm:px-4">
                <dt className="text-xs font-semibold text-ink/65">Tahun Berdiri</dt>
                <dd className="mt-0.5 text-lg font-extrabold text-primary-dark">{profile.tahunBerdiri}</dd>
              </div>
              <div className="py-2 pl-4 sm:px-4">
                <dt className="text-xs font-semibold text-ink/65">Status</dt>
                <dd className="mt-0.5 text-lg font-extrabold text-primary-dark">{profile.status}</dd>
              </div>
            </dl>

            <Card>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-dark sm:text-xl">
                <Building2 className="h-5 w-5 text-primary" />
                Identitas & Lokasi
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-surface p-4">
                  <p className="text-xs font-bold text-primary">Nama Sekolah</p>
                  <p className="mt-1 font-bold text-ink">
                    {profile.nama} {profile.kecamatan}
                  </p>
                </div>
                <div className="rounded-lg bg-surface p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                    <MapPin className="h-3.5 w-3.5" />
                    Alamat
                  </p>
                  <p className="mt-1 font-semibold text-ink">{profile.alamat}</p>
                </div>
                <div className="rounded-lg bg-surface p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                    <Mail className="h-3.5 w-3.5" />
                    Email Resmi
                  </p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-1 block break-all font-semibold text-primary hover:underline"
                  >
                    {profile.email}
                  </a>
                </div>
                <div className="rounded-lg bg-surface p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Legalitas & Status
                  </p>
                  <p className="mt-1 font-semibold text-ink">
                    {profile.status} · Akreditasi {profile.akreditasi} · NPSN {profile.npsn}
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-dark">
                  <HeartHandshake className="h-5 w-5 text-primary" />
                  Sambutan Kepala Sekolah
                </h2>
                <div className="mt-4 flex flex-col gap-4 rounded-lg bg-surface p-4 sm:flex-row sm:items-start">
                  {sambutan?.foto && (
                    <img
                      src={sambutan.foto}
                      alt={displayOrSoon(sambutan.nama, 'Kepala Sekolah')}
                      className="aspect-[4/5] w-32 shrink-0 rounded-lg border border-primary/15 object-cover object-top"
                    />
                  )}
                  <div className="text-sm leading-relaxed text-ink/85">
                    <p className="whitespace-pre-line">
                      {displayOrSoon(sambutan?.pesan, 'Segera hadir.')}
                    </p>
                    {!isEmptyValue(sambutan?.nama) && (
                      <>
                        <p className="mt-3 font-bold text-primary-dark">{sambutan.nama}</p>
                        <p className="text-xs text-ink/65">
                          {displayOrSoon(sambutan?.jabatan, 'Kepala Sekolah')}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-dark">
                  <Award className="h-5 w-5 text-primary" />
                  Sejarah Singkat
                </h2>
                <p className="mt-4 whitespace-pre-line rounded-lg bg-surface p-4 text-sm leading-relaxed text-ink/85">
                  {displayOrSoon(profile.profil?.sejarah, 'Segera hadir.')}
                </p>
                <p className="mt-3 text-xs text-ink/65">
                  Tahun berdiri tercatat: {profile.tahunBerdiri}.
                </p>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card variant="soft">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-dark">
                  <Compass className="h-5 w-5 text-primary" />
                  Visi
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/90 sm:text-base">
                  {displayOrSoon(profile.profil?.visi, 'Segera hadir.')}
                </p>
              </Card>

              <Card>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-primary-dark">
                  <Target className="h-5 w-5 text-primary" />
                  Misi
                </h2>
                {misiList.length > 0 ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink/85">
                    {misiList.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-ink/75">Segera hadir.</p>
                )}
              </Card>
            </div>

            <Card variant="outline" className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-extrabold text-primary-dark">
                  Kenali Lingkungan & Pendidik Kami
                </h2>
                <p className="mt-1 text-sm text-ink/75">
                  Lihat informasi guru dan staf serta fasilitas penunjang pembelajaran.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button to="/guru-staf" variant="primary" size="sm">
                  Guru dan Staf
                </Button>
                <Button to="/fasilitas" variant="outline" size="sm">
                  Fasilitas
                </Button>
              </div>
            </Card>
          </div>
        )}
      </section>
    </div>
  );
}
