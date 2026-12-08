import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { territoryVideo } from '@/lib/territory-video';

// Vídeo de capa: a janela do vídeo fica sobre o degradê, como as telas do produto (sl2-media + sl2-screen).
// A prévia sem som roda em laço e o play, no mesmo quadro, troca pela apresentação completa, com narração,
// legendas e capítulos no idioma do site.
// Com "reduzir movimento" ligado, a prévia fica parada no pôster.
export function FeatureVideo({ lang, label, captionsLabel, chaptersLabel, background }: {
  lang: string;
  /** Nome acessível do botão de play e do vídeo. */
  label: string;
  captionsLabel: string;
  chaptersLabel: string;
  background?: string;
}) {
  const v = territoryVideo(lang);
  const [playing, setPlaying] = useState(false);
  const preview = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = preview.current;
    if (!el) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => { if (mq.matches) el.pause(); else el.play().catch(() => {}); };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [playing]);

  return (
    <div className="h2-media sl2-media tv-media" style={background ? { backgroundImage: background } : undefined}>
      <div className="sl2-screen tv-frame">
        {playing ? (
          <video key={v.src} className="hv-video" src={v.src} autoPlay controls playsInline preload="auto" aria-label={label}>
            <track kind="captions" src={v.captions} srcLang={v.srclang} label={captionsLabel} />
            <track kind="chapters" src={v.chapters} srcLang={v.srclang} label={chaptersLabel} />
          </video>
        ) : (
          <>
            <video ref={preview} className="hv-video hv-preview" src={v.preview} poster={v.poster} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} onClick={() => setPlaying(true)} />
            <button type="button" className="hv-play" onClick={() => setPlaying(true)} aria-label={label}>
              <Play size={28} fill="currentColor" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
