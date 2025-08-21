import { Head, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';
import { Transition } from '@headlessui/react';

import AppearanceTabs from '@/components/appearance-tabs';
import HeadingSmall from '@/components/heading-small';
import { SharedData, type BreadcrumbItem } from '@/types';

import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import { Palette, SettingsIcon } from 'lucide-react';
import { applyThemeColors } from '@/utils/theme';
import { useAppearance } from '@/hooks/use-appearance';
import { Breadcrumbs } from '@/components/breadcrumbs';

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Appearance settings',
    href: '/settings/appearance',
    icon: Palette,
  },
];

type AppearanceForm = {
  primary_color: string;
  secondary_color: string;
  dark_primary_color: string;
  dark_secondary_color: string;
};


export default function Appearance() {
  const { auth } = usePage<SharedData>().props;
  const { setUserSettings } = useAppearance();

  // Default color constants (match those in theme.ts)
  const DEFAULT_COLORS = {
    primary: '#22c55e',
    secondary: '#6b7280',
    dark_primary: '#15803d',
    dark_secondary: '#374151',
  };

  // Helper function to get display color (use default if empty)
  const getDisplayColor = (value: string, defaultColor: string): string => {
    return value.trim() || defaultColor;
  };

  const {
    data: formData,
    setData: setFormData,
    put,
    errors,
    processing,
    recentlySuccessful,
  } = useForm<Required<AppearanceForm>>({
    primary_color: DEFAULT_COLORS.primary,
    secondary_color: DEFAULT_COLORS.secondary,
    dark_primary_color: DEFAULT_COLORS.dark_primary,
    dark_secondary_color: DEFAULT_COLORS.dark_secondary,
  });

  const [appliedColors, setAppliedColors] = useState<AppearanceForm>({
    primary_color: DEFAULT_COLORS.primary,
    secondary_color: DEFAULT_COLORS.secondary,
    dark_primary_color: DEFAULT_COLORS.dark_primary,
    dark_secondary_color: DEFAULT_COLORS.dark_secondary,
  });

  // Load settings on mount
  useEffect(() => {
    fetch(route('settings.edit'))
      .then((res) => res.json())
      .then((settings) => {
        const primary = settings.primary_color || DEFAULT_COLORS.primary;
        const secondary = settings.secondary_color || DEFAULT_COLORS.secondary;
        const dark_primary = settings.dark_primary_color || DEFAULT_COLORS.dark_primary;
        const dark_secondary = settings.dark_secondary_color || DEFAULT_COLORS.dark_secondary;

        setFormData({
          primary_color: primary,
          secondary_color: secondary,
          dark_primary_color: dark_primary,
          dark_secondary_color: dark_secondary,
        });

        setAppliedColors({
          primary_color: primary,
          secondary_color: secondary,
          dark_primary_color: dark_primary,
          dark_secondary_color: dark_secondary,
        });

        // Update the appearance provider with the settings
        setUserSettings({
          primary_color: primary,
          secondary_color: secondary,
          dark_primary_color: dark_primary,
          dark_secondary_color: dark_secondary,
        });

        // Check current theme mode to apply correct colors
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const savedAppearance = (localStorage.getItem('appearance') as 'light' | 'dark' | 'system') || 'system';
        const isDark = savedAppearance === 'dark' || (savedAppearance === 'system' && prefersDark);
        
        applyThemeColors(primary, secondary, dark_primary, dark_secondary, isDark);
      })
      .catch((err) => {
        console.error('Failed to fetch appearance settings:', err);
      });
  }, []);


  const submitAppearance: FormEventHandler = (e) => {
    e.preventDefault();

    put(route('settings.update'), {
      preserveScroll: true,
      onSuccess: () => {
        // Update the appearance provider with the new settings
        setUserSettings({
          primary_color: formData.primary_color,
          secondary_color: formData.secondary_color,
          dark_primary_color: formData.dark_primary_color,
          dark_secondary_color: formData.dark_secondary_color,
        });

        // Check current theme mode to apply correct colors on save
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const savedAppearance = (localStorage.getItem('appearance') as 'light' | 'dark' | 'system') || 'system';
        const isDark = savedAppearance === 'dark' || (savedAppearance === 'system' && prefersDark);
        
        applyThemeColors(formData.primary_color, formData.secondary_color, formData.dark_primary_color, formData.dark_secondary_color, isDark);

        setAppliedColors({
          primary_color: formData.primary_color,
          secondary_color: formData.secondary_color,
          dark_primary_color: formData.dark_primary_color,
          dark_secondary_color: formData.dark_secondary_color,
        });
      },
    });
  };

  const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
  const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Appearance settings" />

      <div className="flex items-center gap-2 bg-grey-50 px-4 pt-3">
          <IconComponent className="w-5 h-5 text-black dark:text-white" />
          <Breadcrumbs breadcrumbs={breadcrumbs} />
      </div>

      <SettingsLayout>
        <div className="space-y-6">
          {/* <HeadingSmall
            title="Appearance settings"
            description="Update your account's appearance settings"
          /> */}
          <AppearanceTabs />

        <form onSubmit={submitAppearance} className="space-y-6 mt-4">
          <div className="grid grid-cols-1 gap-4 max-w-sm">
            {/* Primary Color */}
            <div>
              <Label htmlFor="primary_color">Primary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="primary_color"
                  value={formData.primary_color}
                  onChange={(e) => setFormData('primary_color', e.target.value)}
                  type="text"
                  autoComplete="primary-color"
                  placeholder="#16a34a"
                />
                <div className="relative h-8 w-12 rounded-md border dark:border-white overflow-hidden">
                  <div
                    className="w-full h-full"
                    style={{ backgroundColor: getDisplayColor(formData.primary_color, DEFAULT_COLORS.primary) }}
                  ></div>
                  <input
                    type="color"
                    value={getDisplayColor(formData.primary_color, DEFAULT_COLORS.primary)}
                    onChange={(e) => setFormData('primary_color', e.target.value)}
                    className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>
              <InputError message={errors.primary_color} />
            </div>

            {/* Secondary Color */}
            <div>
              <Label htmlFor="secondary_color">Secondary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="secondary_color"
                  value={formData.secondary_color}
                  onChange={(e) => setFormData('secondary_color', e.target.value)}
                  type="text"
                  autoComplete="secondary-color"
                  placeholder="#facc15"
                />
                <div className="relative h-8 w-12 rounded-md border dark:border-white overflow-hidden">
                  <div
                    className="w-full h-full"
                    style={{ backgroundColor: getDisplayColor(formData.secondary_color, DEFAULT_COLORS.secondary) }}
                  ></div>
                  <input
                    type="color"
                    value={getDisplayColor(formData.secondary_color, DEFAULT_COLORS.secondary)}
                    onChange={(e) => setFormData('secondary_color', e.target.value)}
                    className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>
              <InputError message={errors.secondary_color} />
            </div>

            {/* Dark Primary Color */}
            <div>
              <Label htmlFor="dark_primary_color">Dark Mode Primary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="dark_primary_color"
                  value={formData.dark_primary_color}
                  onChange={(e) => setFormData('dark_primary_color', e.target.value)}
                  type="text"
                  autoComplete="dark-primary-color"
                  placeholder="#15803d"
                />
                <div className="relative h-8 w-12 rounded-md border dark:border-white overflow-hidden">
                  <div
                    className="w-full h-full"
                    style={{ backgroundColor: getDisplayColor(formData.dark_primary_color, DEFAULT_COLORS.dark_primary) }}
                  ></div>
                  <input
                    type="color"
                    value={getDisplayColor(formData.dark_primary_color, DEFAULT_COLORS.dark_primary)}
                    onChange={(e) => setFormData('dark_primary_color', e.target.value)}
                    className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>
              <InputError message={errors.dark_primary_color} />
            </div>

            {/* Dark Secondary Color */}
            <div>
              <Label htmlFor="dark_secondary_color">Dark Mode Secondary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="dark_secondary_color"
                  value={formData.dark_secondary_color}
                  onChange={(e) => setFormData('dark_secondary_color', e.target.value)}
                  type="text"
                  autoComplete="dark-secondary-color"
                  placeholder="#374151"
                />
                <div className="relative h-8 w-12 rounded-md border dark:border-white overflow-hidden">
                  <div
                    className="w-full h-full"
                    style={{ backgroundColor: getDisplayColor(formData.dark_secondary_color, DEFAULT_COLORS.dark_secondary) }}
                  ></div>
                  <input
                    type="color"
                    value={getDisplayColor(formData.dark_secondary_color, DEFAULT_COLORS.dark_secondary)}
                    onChange={(e) => setFormData('dark_secondary_color', e.target.value)}
                    className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>
              <InputError message={errors.dark_secondary_color} />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button className="bg-theme-primary hover:bg-theme-primary-opacity text-white" disabled={processing}>
              {processing ? 'Saving...' : 'Save'}
            </Button>

            <Transition
              show={recentlySuccessful}
              enter="transition ease-in-out"
              enterFrom="opacity-0"
              leave="transition ease-in-out"
              leaveTo="opacity-0"
            >
              <p className="text-sm text-neutral-600">Saved</p>
            </Transition>
          </div>
        </form>
        
        </div>
      </SettingsLayout>
    </AppLayout>
  );
}
