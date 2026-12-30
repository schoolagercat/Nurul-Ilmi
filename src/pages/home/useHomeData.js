import { useEffect, useState } from 'react';
import { getExtracurriculars } from '../../services/academicService';
import { getNewsList } from '../../services/contentService';

/** Memuat daftar ekskul dan berita; bila gagal, bagian terkait cukup disembunyikan. */
export default function useHomeData() {
  const [ekskul, setEkskul] = useState([]);
  const [news, setNews] = useState([]);

  useEffect(() => {
    const toList = (data) => (Array.isArray(data) ? data : []);
    getExtracurriculars().then((d) => setEkskul(toList(d))).catch(() => {});
    getNewsList().then((d) => setNews(toList(d).slice(0, 2))).catch(() => {});
  }, []);

  return { ekskul, news };
}
