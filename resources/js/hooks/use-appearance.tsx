// hooks/theme-context.tsx
import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { applyThemeColors, applyThemeColorsForCurrentMode } from '@/utils/theme';

export type Appearance = 'light' | 'dark' | 'system';

interface AppearanceContextType {
  appearance: Appearance;
  updateAppearance: (mode: Appearance) => void;
  setUserSettings: (settings: any) => void;
}

const AppearanceContext = createContext<AppearanceContextType | undefined>(undefined);

const prefersDark = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches;

const applyTheme = (appearance: Appearance, settings?: any) => {
  const isDark = appearance === 'dark' || (appearance === 'system' && prefersDark());
  document.documentElement.classList.toggle('dark', isDark);
  
  // Apply custom colors based on current theme mode
  if (settings) {
    applyThemeColors(
      settings.primary_color,
      settings.secondary_color,
      settings.dark_primary_color,
      settings.dark_secondary_color,
      isDark
    );
  }
};

const setCookie = (name: string, value: string, days = 365) => {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

const mediaQuery = () =>
  typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>('system');
  const [userSettings, setUserSettings] = useState<any>(null);

  const updateAppearance = useCallback((mode: Appearance) => {
    setAppearance(mode);
    localStorage.setItem('appearance', mode);
    setCookie('appearance', mode);
    applyTheme(mode, userSettings);
  }, [userSettings]);

  useEffect(() => {
  const saved = (localStorage.getItem('appearance') as Appearance) || 'system';
  setAppearance(saved);
  applyTheme(saved, userSettings);

  const handleSystemThemeChange = () => {
    const current = localStorage.getItem('appearance') as Appearance;
    applyTheme(current || 'system', userSettings);
  };

  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === 'appearance' && e.newValue) {
      const newAppearance = e.newValue as Appearance;
      setAppearance(newAppearance);
      applyTheme(newAppearance, userSettings);
    }
  };

  mediaQuery()?.addEventListener('change', handleSystemThemeChange);
  window.addEventListener('storage', handleStorageChange);

  return () => {
    mediaQuery()?.removeEventListener('change', handleSystemThemeChange);
    window.removeEventListener('storage', handleStorageChange);
  };
}, [userSettings]);

  // Reapply colors when settings change (e.g., when user updates colors)
  useEffect(() => {
    if (userSettings) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const savedAppearance = (localStorage.getItem('appearance') as 'light' | 'dark' | 'system') || 'system';
      const isDark = savedAppearance === 'dark' || (savedAppearance === 'system' && prefersDark);
      
      applyThemeColors(
        userSettings.primary_color,
        userSettings.secondary_color,
        userSettings.dark_primary_color,
        userSettings.dark_secondary_color,
        isDark
      );
    }
  }, [userSettings]);

  return (
    <AppearanceContext.Provider value={{ appearance, updateAppearance, setUserSettings }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error('useAppearance must be used within AppearanceProvider');
  return context;
}
