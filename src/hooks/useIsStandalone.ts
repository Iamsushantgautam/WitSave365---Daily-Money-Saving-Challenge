import { useEffect, useState } from 'react';

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

export function useIsStandalone(): boolean {
  const [isStandalone, setIsStandalone] = useState<boolean>(() => detectStandalone());

  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');
    const handleChange = () => setIsStandalone(detectStandalone());
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return isStandalone;
}
