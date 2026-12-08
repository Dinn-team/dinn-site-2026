import { useEffect, useState } from 'react';

/**
 * "Reduzir movimento", lido só depois de montar: o servidor não sabe a preferência, e decidir no primeiro
 * desenho faz o HTML do servidor divergir do navegador.
 */
export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setStill(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
  return still;
}
