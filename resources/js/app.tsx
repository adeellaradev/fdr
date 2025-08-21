import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { AppearanceProvider, useAppearance } from './hooks/use-appearance';
import { ToastProvider } from './components/ui/toaster-provider';
import { initializeThemeFromSettings } from './utils/theme';
import { useEffect } from 'react';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

function AppWithSettings({ settings, App, ...props }: any) {
    const { setUserSettings } = useAppearance();
    
    useEffect(() => {
        setUserSettings(settings);
    }, [settings, setUserSettings]);
    
    return <App {...props} />;
}

createInertiaApp({
    title: (title) => title ? `${title} - ${appName}` : appName,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        // Initialize theme colors from user settings on app load
        const settings = props.initialPage.props.auth?.settings;
        initializeThemeFromSettings(settings);

        root.render(
        <ToastProvider>
            <AppearanceProvider>
                <AppWithSettings settings={settings} App={App} {...props} />
            </AppearanceProvider>
        </ToastProvider>
    );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
// initializeTheme();
