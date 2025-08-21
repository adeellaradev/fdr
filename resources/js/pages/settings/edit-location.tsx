import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCountries, useStates } from '@/hooks/useWorld';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import React, { JSX } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Map, SettingsIcon } from 'lucide-react';

export default function EditLocation(): JSX.Element {
    const { location } = usePage().props as {
        location: {
            id: number;
            name: string;
            city: string;
            state_id: number;
            country_id: number;
            zip_code: string;
            is_active: string;
        };
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Settings Location',
            href: '/settings/locations',
            icon: Map
        },
        {
            title: 'Edit Location',
            href: `/settings/locations/${location.id}/edit`,
            icon: undefined
        }
    ];

    const {
        data: form,
        setData,
        put,
        processing,
        errors,
        recentlySuccessful,
    } = useForm({
        name: location.name || '',
        city: location.city || '',
        state_id: location.state_id?.toString() || '',
        country_id: location.country_id?.toString() || '',
        zip_code: location.zip_code || '',
        is_active: location.is_active || '0',
    });

    const { data: countries, loading: loadingCountries } = useCountries();
    const { data: states, loading: loadingStates } = useStates(form.country_id);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('locations.update', { location: location.id }), {
            preserveScroll: true,
        });
    };

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="bg-grey-50 flex items-center gap-2 px-4 pt-3">
                <IconComponent className="h-5 w-5 text-black dark:text-white" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <SettingsLayout>
                <Head title={`Edit Location: ${location.name}`} />

                <div className="max-w-2xl">
                    <h1 className="mb-6 text-2xl font-bold">Edit Location</h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <Label htmlFor="name">
                                Name<span className="text-red-500">*</span>
                            </Label>
                            <Input id="name" value={form.name} onChange={(e) => setData('name', e.target.value)}
                                   required />
                            <InputError message={errors.name} />
                        </div>

                        <div>
                            <Label htmlFor="country_id">
                                Country<span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={form.country_id}
                                onValueChange={(value) => {
                                    setData('country_id', value);
                                    setData('state_id', '');
                                }}
                                disabled={loadingCountries}
                            >
                                <SelectTrigger id="country_id">
                                    <SelectValue placeholder={loadingCountries ? 'Loading…' : 'Select a country'} />
                                </SelectTrigger>
                                <SelectContent>
                                    {countries?.map((c) => (
                                        <SelectItem key={c.id} value={c.id.toString()}>
                                            {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.country_id} />
                        </div>

                        <div>
                            <Label htmlFor="state_id">
                                State<span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={form.state_id}
                                onValueChange={(value) => {
                                    setData('state_id', value);
                                }}
                                disabled={loadingStates}
                            >
                                <SelectTrigger id="state_id">
                                    <SelectValue placeholder={loadingStates ? 'Loading…' : 'Select a state'} />
                                </SelectTrigger>
                                <SelectContent>
                                    {states?.map((s) => (
                                        <SelectItem key={s.id} value={s.id.toString()}>
                                            {s.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.state_id} />
                        </div>

                        <div>
                            <Label htmlFor="city">
                                City <span className="text-red-500">*</span>
                            </Label>
                            <Input id="city" value={form.city} onChange={(e) => setData('city', e.target.value)} required />
                            <InputError message={errors.city} />
                        </div>

                        <div>
                            <Label htmlFor="zip_code">
                                Zip Code<span className="text-red-500">*</span>
                            </Label>
                            <Input id="zip_code" value={form.zip_code}
                                   onChange={(e) => setData('zip_code', e.target.value)} required />
                            <InputError message={errors.zip_code} />
                        </div>

                        <div className="mt-6 flex items-center justify-between">
                            <Link href={route('locations')}>
                                <Button variant="outline">Cancel</Button>
                            </Link>
                            <Button type="submit" disabled={processing}
                                    className="bg-theme-primary text-white hover:text-black">
                                {processing ? 'Updating...' : 'Update'}
                            </Button>
                        </div>

                        {recentlySuccessful &&
                            <div className="text-right text-sm text-theme-primary">Location updated successfully!</div>}
                    </form>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
