import { ArrowRight } from 'lucide-react';
import { useTranslation } from '@/i18n/useTranslation';
import { featurePath } from '@/lib/site-map';
import { gradUrl } from '@/components/site/area-theme';
import { FeatureVideo } from '@/components/features/FeatureVideo';

// O Território é a funcionalidade principal (decisão de 08/12/2026): título e link no padrão das seções
// e a apresentação guiada em vídeo, com a prévia em laço e o play (mesmo componente da página dele).
export function Territory2() {
  const { t, lang } = useTranslation();
  return (
    <section className="h2-section h2-territory" aria-labelledby="h2-territory-title">
      <div className="h2-wrap">
        <div className="h2-head">
          <div>
            <h2 id="h2-territory-title" className="h2-title">{t('home2.territory.title')}</h2>
            <p className="h2-sub">{t('home2.territory.sub')}</p>
          </div>
          <a className="h2-link" href={featurePath('territorio')}>{t('home2.territory.link')} <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
        <FeatureVideo
          lang={lang}
          label={t('home2.territory.play') as string}
          captionsLabel={t('home2.territory.captions') as string}
          chaptersLabel={t('home2.territory.chapters') as string}
          background={gradUrl('web/roxo-noite')}
        />
        <p className="ft2-caption">{t('home2.territory.caption')}</p>
      </div>
    </section>
  );
}
