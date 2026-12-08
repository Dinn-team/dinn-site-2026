import { useEffect, useRef } from 'react';
import type { DemoProps } from './AppDemos';
import { useTranslation } from '@/i18n/useTranslation';
import { useStill } from '@/lib/use-still';
import { territoryVideo } from '@/lib/territory-video';

/**
 * Tela do Território nas listas de funcionalidades (home, Plataforma, /funcionalidades).
 * Exceção ao padrão das telas redesenhadas (DS v2, 10.12): o mapa do Território (globo 3D, mancha de calor,
 * prédios) não cabe no RealKit. A tela é um trecho gravado da tela real com dados de demonstração (o globo gira com os sinais e a câmera
 * voa até a farmácia em 3D). A foto fica de fundo, para o quadro nunca aparecer vazio enquanto o vídeo baixa.
 * Em "reduzir movimento", fica parada na foto.
 */
export function TerritoryDemo(_: DemoProps) {
  const { lang } = useTranslation();
  const v = territoryVideo(lang);
  const still = useStill();
  const clip = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = clip.current;
    if (!el) return;
    if (still) el.pause(); else el.play().catch(() => {});
  }, [still, v.screen]);
  return (
    <div className="dd-stage tv-stage" style={{ backgroundImage: `url(${v.screenPoster})` }}>
      <video ref={clip} key={v.screen} className="tv-clip" src={v.screen} poster={v.screenPoster} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
    </div>
  );
}
