import { useEffect } from 'react';

export function useThemeColors() {
  useEffect(() => {
    const primary = localStorage.getItem('theme-primary-color');
    const hover = localStorage.getItem('theme-primary-hover-color');

    if (primary) {
      document.documentElement.style.setProperty('--primary-color', primary);
    }
    if (hover) {
      document.documentElement.style.setProperty('--primary-hover-color', hover);
    }
  }, []);
}
