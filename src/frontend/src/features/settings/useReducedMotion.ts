import { useState, useEffect } from 'react';

const STORAGE_KEY = 'vibeboard-reduced-motion';

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'true';
  });

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.classList.add('reduce-motion');
    } else {
      document.documentElement.classList.remove('reduce-motion');
    }
  }, [reducedMotion]);

  const toggleReducedMotion = () => {
    const newValue = !reducedMotion;
    setReducedMotion(newValue);
    localStorage.setItem(STORAGE_KEY, String(newValue));
  };

  return { reducedMotion, toggleReducedMotion };
}
