function darkenHexColor(hex: string, percent: number): string {
  if (hex.length === 4) {
    hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }

  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) - amt;
  const G = ((num >> 8) & 0x00ff) - amt;
  const B = (num & 0x0000ff) - amt;

  return (
    '#' +
    (
      0x1000000 +
      (Math.max(0, R) << 16) +
      (Math.max(0, G) << 8) +
      Math.max(0, B)
    )
      .toString(16)
      .slice(1)
  );
}

export function applyThemeColors(
  primary?: string, 
  secondary?: string, 
  darkPrimary?: string, 
  darkSecondary?: string,
  isDark?: boolean
) {
  const defaultPrimary = '#22c55e';
  const defaultSecondary = '#6b7280';
  const defaultDarkPrimary = '#15803d';
  const defaultDarkSecondary = '#374151';

  const primaryColor = primary || defaultPrimary;
  const secondaryColor = secondary || defaultSecondary;
  const darkPrimaryColor = darkPrimary || defaultDarkPrimary;
  const darkSecondaryColor = darkSecondary || defaultDarkSecondary;

  // Determine which colors to use based on current theme
  const activePrimary = isDark ? darkPrimaryColor : primaryColor;
  const activeSecondary = isDark ? darkSecondaryColor : secondaryColor;
  
  const hoverPrimary = darkenHexColor(activePrimary, 15);
  const hoverSecondary = darkenHexColor(activeSecondary, 15);

  // Set the active theme colors that components will use
  document.documentElement.style.setProperty('--color-theme-primary', activePrimary);
  document.documentElement.style.setProperty('--color-theme-primary-opacity', hoverPrimary);
  document.documentElement.style.setProperty('--color-theme-secondary', activeSecondary);
  document.documentElement.style.setProperty('--color-theme-secondary-opacity', hoverSecondary);

  // Also store all colors for reference
  document.documentElement.style.setProperty('--color-theme-light-primary', primaryColor);
  document.documentElement.style.setProperty('--color-theme-light-secondary', secondaryColor);
  document.documentElement.style.setProperty('--color-theme-dark-primary', darkPrimaryColor);
  document.documentElement.style.setProperty('--color-theme-dark-secondary', darkSecondaryColor);
}

export function getCurrentThemeMode(): boolean {
  const prefersDark = typeof window !== 'undefined' && 
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedAppearance = (localStorage.getItem('appearance') as 'light' | 'dark' | 'system') || 'system';
  return savedAppearance === 'dark' || (savedAppearance === 'system' && prefersDark);
}

export function applyThemeColorsForCurrentMode(settings?: { 
  primary_color?: string; 
  secondary_color?: string;
  dark_primary_color?: string;
  dark_secondary_color?: string;
}) {
  const isDark = getCurrentThemeMode();
  applyThemeColors(
    settings?.primary_color, 
    settings?.secondary_color,
    settings?.dark_primary_color,
    settings?.dark_secondary_color,
    isDark
  );
}

export function initializeThemeFromSettings(settings?: { 
  primary_color?: string; 
  secondary_color?: string;
  dark_primary_color?: string;
  dark_secondary_color?: string;
}) {
  const isDark = getCurrentThemeMode();
  
  // Apply dark class if needed
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark);
  }

  // Apply theme colors with current mode
  applyThemeColors(
    settings?.primary_color, 
    settings?.secondary_color,
    settings?.dark_primary_color,
    settings?.dark_secondary_color,
    isDark
  );
}