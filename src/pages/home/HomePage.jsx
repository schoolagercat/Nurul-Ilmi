import { useSite } from '../../providers/SiteProvider';
import useHomeData from './useHomeData';
import Hero from './Hero';
import Greeting from './Greeting';
import Programs from './Programs';
import Documentation from './Documentation';
import LatestNews from './LatestNews';

export default function HomePage() {
  const { siteInfo } = useSite();
  const { ekskul, news } = useHomeData();
  const photo = siteInfo?.fotoGedung || siteInfo?.fotoHero || null;

  return (
    <>
      <Hero siteInfo={siteInfo} photo={photo} />
      <Greeting sambutan={siteInfo?.profil?.sambutanKepalaSekolah} />
      <Programs ekskul={ekskul} />
      <Documentation photo={photo} />
      {news.length > 0 && <LatestNews news={news} />}
    </>
  );
}
