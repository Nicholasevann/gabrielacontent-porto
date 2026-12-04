'use client';
import { useEffect, useState } from 'react';

export function usePortfolioLimit(desktop = 3, mobile = 4) {
  const [limit, setLimit] = useState(desktop);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 680px)');
    const update = () => setLimit(media.matches ? mobile : desktop);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [desktop, mobile]);

  return limit;
}
