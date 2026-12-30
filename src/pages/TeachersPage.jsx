import { useCallback, useEffect, useMemo, useState } from 'react';
import { UserRound } from 'lucide-react';
import OrganicPageHeader from '../components/layout/OrganicPageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StatusState';
import { getTeachers } from '../services/schoolService';
import { displayOrSoon, isEmptyValue } from '../utils/helpers';

const ALL_GROUPS = ['Pimpinan', 'Guru', 'Staf'];

export default function TeachersPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [activeFilter, setActiveFilter] = useState('Semua');

  const loadData = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getTeachers();
      setItems(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableFilters = useMemo(() => {
    const present = ALL_GROUPS.filter((group) =>
      items.some((item) => item.kelompok === group)
    );
    return present.length > 1 ? ['Semua', ...present] : [];
  }, [items]);

  const filtered = useMemo(() => {
    if (activeFilter === 'Semua') return items;
    return items.filter((item) => item.kelompok === activeFilter);
  }, [items, activeFilter]);

  const groupedByJabatan = useMemo(() => {
    const groups = new Map();
    for (const person of filtered) {
      const key = isEmptyValue(person.jabatan) ? 'Lainnya' : person.jabatan.trim();
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(person);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  return (
    <div>
      <OrganicPageHeader
        title="Guru dan Staf"
        subtitle="Daftar pendidik dan tenaga kependidikan SD Muhammadiyah Nurul Ilmi Karangdowo."
        breadcrumbs={[
          { label: 'Profil', to: '/profil' },
          { label: 'Guru dan Staf' },
        ]}
      />

      <section className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {availableFilters.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2 border-b border-primary/12 pb-4">
            {availableFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                  activeFilter === filter
                    ? 'bg-primary text-white'
                    : 'bg-white text-ink border border-primary/15 hover:bg-mist'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}

        {status === 'loading' && <LoadingState message="Memuat data guru dan staf..." />}
        {status === 'error' && (
          <ErrorState message="Data guru dan staf gagal dimuat." onRetry={loadData} />
        )}
        {status === 'success' && filtered.length === 0 && (
          <EmptyState
            title="Data guru dan staf segera hadir"
            message="Profil pendidik dan tenaga kependidikan akan ditampilkan di sini."
            actionLabel={activeFilter !== 'Semua' ? 'Tampilkan Semua' : undefined}
            onAction={activeFilter !== 'Semua' ? () => setActiveFilter('Semua') : undefined}
          />
        )}

        {status === 'success' && groupedByJabatan.length > 0 && (
          <div className="space-y-8 divide-y divide-primary/12">
            {groupedByJabatan.map(([jabatan, members], index) => (
              <div key={jabatan} className={index > 0 ? 'pt-8' : ''}>
                <div className="mb-4 flex items-baseline justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-4 w-1 rounded-full bg-accent" aria-hidden="true" />
                    <h2 className="text-lg font-extrabold text-primary-dark sm:text-xl">
                      {jabatan}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-ink/60">
                    {members.length} orang
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  {members.map((person) => (
                    <div
                      key={person.id}
                      className="flex flex-col items-center rounded-xl border border-primary/15 bg-white p-3.5 text-center sm:p-5"
                    >
                      {person.foto ? (
                        <img
                          src={person.foto}
                          alt={displayOrSoon(person.nama, 'Pendidik')}
                          className="h-16 w-16 rounded-lg border border-primary/15 object-cover object-top sm:h-20 sm:w-20"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-primary/15 bg-mist text-primary sm:h-20 sm:w-20">
                          <UserRound className="h-7 w-7 sm:h-9 sm:w-9" aria-hidden="true" />
                        </div>
                      )}

                      <h3 className="mt-3 text-sm font-extrabold leading-snug text-primary-dark sm:text-base">
                        {displayOrSoon(person.nama)}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-ink/70">
                        {displayOrSoon(person.jabatan)}
                      </p>
                      {!isEmptyValue(person.bidang) && (
                        <p className="mt-1 text-[11px] text-ink/60">
                          {person.bidang}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
