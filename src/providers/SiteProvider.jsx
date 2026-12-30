import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { schoolInfo as defaultSchoolInfo } from '../data/schoolData';
import { getSchoolProfile } from '../services/schoolService';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [siteInfo, setSiteInfo] = useState(defaultSchoolInfo);
  const [siteError, setSiteError] = useState('');

  const refreshSiteInfo = useCallback(async () => {
    try {
      const data = await getSchoolProfile();
      if (data) {
        setSiteInfo(data);
        setSiteError('');
      }
    } catch (error) {
      setSiteError(error?.message || 'Gagal memuat data sekolah dari Supabase.');
    }
  }, []);

  useEffect(() => {
    refreshSiteInfo();
  }, [refreshSiteInfo]);

  return (
    <SiteContext.Provider value={{ siteInfo, refreshSiteInfo, siteError }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite harus digunakan di dalam SiteProvider.');
  }
  return context;
}
