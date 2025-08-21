import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toaster-provider';
import CustomerAddressRow from '@/components/customer-address-row';
import { getCsrfToken } from '@/utils/csrf';

type Shop = { id: number; name?: string; domain?: string; shop_url?: string };

type Address = {
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    province?: string;
    country: string;
    zip: string;
    phone?: string;
    default: boolean;
    country_code?: string;
};

type FormState = {
    store_id: number | '';
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    accepts_marketing: boolean;
    verified_email: boolean;
    addresses: Address[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Customers', href: '/customers' },
    { title: 'Create', href: '/customers/create' },
];

export default function CreateCustomer() {
    const { showToast } = useToast();
    const [shops, setShops] = useState<Shop[]>([]);
    const [loadingShops, setLoadingShops] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [form, setForm] = useState<FormState>({
        store_id: '',
        email: '',
        first_name: '',
        last_name: '',
        phone: '',
        accepts_marketing: false,
        verified_email: true,
        addresses: [
            {
                company: '',
                address1: '',
                address2: '',
                city: '',
                province: '',
                country: 'Canada',
                zip: '',
                phone: '',
                default: true,
                country_code: 'CA',
            },
        ],
    });

    const loadShops = async () => {
        setLoadingShops(true);
        try {
            const res = await fetch('/api/company/stores');
            const data: Shop[] = await res.json();
            setShops(data || []);
            if (data?.length && !form.store_id) {
                setForm((f) => ({ ...f, store_id: data[0].id }));
            }
        } catch (e) {
            console.error('Failed to load shops', e);
            showToast({
                title: 'Shop Load Failed',
                description: 'Could not load Shopify shops.',
                variant: 'destructive',
            });
        } finally {
            setLoadingShops(false);
        }
    };

    useEffect(() => {
        loadShops();
    }, []);

    const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const updateAddress = (index: number, key: keyof Address, value: any) => {
        setForm((prev) => {
            const next = [...prev.addresses];
            next[index] = { ...next[index], [key]: value };
            if (key === 'default' && value === true) {
                for (let i = 0; i < next.length; i++) {
                    if (i !== index) next[i].default = false;
                }
            }
            return { ...prev, addresses: next };
        });
    };

    const addAddress = () => {
        setForm((prev) => ({
            ...prev,
            addresses: [
                ...prev.addresses,
                {
                    company: '',
                    address1: '',
                    address2: '',
                    city: '',
                    province: '',
                    country: 'Canada',
                    zip: '',
                    phone: '',
                    default: prev.addresses.length === 0,
                    country_code: 'CA',
                },
            ],
        }));
    };

    const removeAddress = (index: number) => {
        setForm((prev) => {
            const next = prev.addresses.filter((_, i) => i !== index);
            return { ...prev, addresses: next.length ? next : prev.addresses };
        });
    };

    const validate = (): boolean => {
        const e: Record<string, string> = {};
        if (!form.store_id) e.store_id = 'Please choose a shop.';
        if (!form.email && !form.phone) {
            e.email = 'Email or phone is required.';
            e.phone = 'Email or phone is required.';
        }
        if (!form.first_name && !form.last_name) {
            e.first_name = 'First or last name is required.';
            e.last_name = 'First or last name is required.';
        }
        const a0 = form.addresses[0];
        if (a0) {
            if (!a0.address1) e['addresses.0.address1'] = 'Address line 1 is required.';
            if (!a0.city) e['addresses.0.city'] = 'City is required.';
            if (!a0.country) e['addresses.0.country'] = 'Country is required.';
            if (!a0.zip) e['addresses.0.zip'] = 'Postal/ZIP is required.';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) {
            showToast({
                title: 'Validation Error',
                description: 'Please correct the highlighted fields.',
                variant: 'destructive',
            });
            return;
        }

        setSubmitting(true);
        setErrors({});

        try {
            const res = await fetch('/api/customers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    store_id: form.store_id,
                    email: form.email || null,
                    first_name: form.first_name || null,
                    last_name: form.last_name || null,
                    phone: form.phone || null,
                    accepts_marketing: !!form.accepts_marketing,
                    verified_email: !!form.verified_email,
                    addresses: form.addresses,
                }),
            });

            const result = await res.json();

            if (!res.ok) {
                if (result?.errors && typeof result.errors === 'object') {
                    setErrors(result.errors);
                }
                throw new Error(result?.message || 'Failed to create customer');
            }

            showToast({
                title: 'Customer Created',
                description: 'Customer was created on Shopify and saved locally.',
                variant: 'default',
            });

            router.visit('/customers');
        } catch (err: any) {
            console.error(err);
            showToast({
                title: 'Create Failed',
                description: err.message || 'Unknown error',
                variant: 'destructive',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const fieldError = (key: string) =>
        errors[key] ? <p className="mt-1 text-sm text-red-600">{errors[key]}</p> : null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Customer" />
            <div className="px-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Create Customer</h1>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 rounded-xl border border-gray-200 p-6 shadow dark:border-gray-700 lg:grid-cols-2">
                        {/* Shop */}
                        <div>
                            <label className="block text-sm font-medium">Shop</label>
                            <select
                                className="mt-1 w-full rounded-md border px-3 py-2"
                                value={form.store_id}
                                onChange={(e) => updateField('store_id', Number(e.target.value))}
                                disabled={loadingShops}
                            >
                                <option value="" disabled>
                                    {loadingShops ? 'Loading shops…' : 'Select a shop'}
                                </option>
                                {shops.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name || s.domain || s.shop_url}
                                    </option>
                                ))}
                            </select>
                            {fieldError('store_id')}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium">Email</label>
                            <input
                                type="email"
                                className="mt-1 w-full rounded-md border px-3 py-2"
                                value={form.email}
                                onChange={(e) => updateField('email', e.target.value)}
                                placeholder="customer@example.com"
                            />
                            {fieldError('email')}
                        </div>

                        {/* First name */}
                        <div>
                            <label className="block text-sm font-medium">First name</label>
                            <input
                                type="text"
                                className="mt-1 w-full rounded-md border px-3 py-2"
                                value={form.first_name}
                                onChange={(e) => updateField('first_name', e.target.value)}
                                placeholder="John"
                            />
                            {fieldError('first_name')}
                        </div>

                        {/* Last name */}
                        <div>
                            <label className="block text-sm font-medium">Last name</label>
                            <input
                                type="text"
                                className="mt-1 w-full rounded-md border px-3 py-2"
                                value={form.last_name}
                                onChange={(e) => updateField('last_name', e.target.value)}
                                placeholder="Doe"
                            />
                            {fieldError('last_name')}
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium">Phone</label>
                            <input
                                type="tel"
                                className="mt-1 w-full rounded-md border px-3 py-2"
                                value={form.phone}
                                onChange={(e) => updateField('phone', e.target.value)}
                                placeholder="+1 555 555 5555"
                            />
                            {fieldError('phone')}
                        </div>

                        {/* Flags */}
                        <div className="flex items-center gap-6">
                            <label className="inline-flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={form.accepts_marketing}
                                    onChange={(e) => updateField('accepts_marketing', e.target.checked)}
                                    className='accent-theme-primary'
                                />
                                <span className="text-sm">Accepts marketing</span>
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={form.verified_email}
                                    onChange={(e) => updateField('verified_email', e.target.checked)}
                                    className='accent-theme-primary'
                                />
                                <span className="text-sm">Verified email</span>
                            </label>
                        </div>
                    </div>

                    {/* Addresses */}
                    <div className="space-y-4 rounded-xl border border-gray-200 p-6 shadow dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold">Addresses</h2>
                            <Button type="button" size="sm" onClick={addAddress}>
                                Add Address
                            </Button>
                        </div>

                        {form.addresses.map((addr, i) => (
                            <div key={i} className="grid grid-cols-1 gap-4 rounded-lg border p-4 lg:grid-cols-3">
                                <div className="lg:col-span-1">
                                    <label className="block text-sm font-medium">Company</label>
                                    <input
                                        type={'text'}
                                        className="mt-1 w-full rounded-md border px-3 py-2"
                                        value={addr.company || ''}
                                        onChange={(e) => updateAddress(i, 'company', e.target.value)}
                                    />
                                </div>

                                <div className="lg:col-span-1">
                                    <label className="block text-sm font-medium">Address 1</label>
                                    <input
                                        type={'text'}
                                        className="mt-1 w-full rounded-md border px-3 py-2"
                                        value={addr.address1}
                                        onChange={(e) => updateAddress(i, 'address1', e.target.value)}
                                    />
                                    {fieldError(`addresses.${i}.address1`)}
                                </div>

                                <div className="lg:col-span-1">
                                    <label className="block text-sm font-medium">Address 2</label>
                                    <input
                                        type={'text'}
                                        className="mt-1 w-full rounded-md border px-3 py-2"
                                        value={addr.address2 || ''}
                                        onChange={(e) => updateAddress(i, 'address2', e.target.value)}
                                    />
                                </div>

                                {/* External address row component */}
                                <CustomerAddressRow
                                    index={i}
                                    addr={addr}
                                    updateAddress={updateAddress}
                                    fieldError={fieldError}
                                />

                                <div>
                                    <label className="block text-sm font-medium">ZIP / Postal code</label>
                                    <input
                                        type={'text'}
                                        className="mt-1 w-full rounded-md border px-3 py-2"
                                        value={addr.zip}
                                        onChange={(e) => updateAddress(i, 'zip', e.target.value)}
                                    />
                                    {fieldError(`addresses.${i}.zip`)}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium">Phone</label>
                                    <input
                                        type={'tel'}
                                        className="mt-1 w-full rounded-md border px-3 py-2"
                                        value={addr.phone || ''}
                                        onChange={(e) => updateAddress(i, 'phone', e.target.value)}
                                        placeholder="+1 555 555 5555"
                                    />
                                </div>

                                <div className="flex items-center gap-3">
                                    <label className="inline-flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={addr.default}
                                            onChange={(e) => updateAddress(i, 'default', e.target.checked)}
                                            className='accent-theme-primary'
                                        />
                                        <span className="text-sm">Default</span>
                                    </label>

                                    {form.addresses.length > 1 && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => removeAddress(i)}
                                            className="ml-auto"
                                        >
                                            Remove
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.visit('/customers')}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="bg-theme-primary text-white hover:bg-theme-primary-opacity"
                            disabled={submitting}
                        >
                            {submitting ? 'Creating…' : 'Create Customer'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
