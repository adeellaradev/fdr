import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import SettingsLayout from '@/layouts/settings/layout';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link, useForm } from '@inertiajs/react';
import { Building, ChevronDown, ChevronUp, PlusIcon, SettingsIcon } from 'lucide-react';
import React, { FormEventHandler, JSX, useEffect, useRef, useState } from 'react';
import PackingSlipLogo from '@/components/packing-slip-logo';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Company } from '@/components/switchers/company-switcher';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Company Settings',
        href: '/company/settings',
        icon: Building,
    },
];

interface CompanyDetail {
    [key: string]: any;
    id?: number;
    company_id?: number;
    client_id: string;
    name: string;
    status: string;
    legal_client_name: string;
    parent_id: number|null;
    brand: string;
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
    phone_number: string;
    email: string;
    fax: string;
    site: string;
    is_equal_ship: boolean;
    is_onboarding: boolean;
    is_vip: boolean;
    image: File | null;
    packing_slip_logo: File | null;
    image_url?: string;
    slip_logo_url?: string;
}

// interface ApiResponse {
//     company: {
//         id: number;
//         name: string;
//         role: string;
//         created_at: string;
//         updated_at: string;
//         pivot: {
//             user_id: number;
//             company_id: number;
//         };
//         details: CompanyDetail;
//     };
// }

interface ImageData {
    id?: string;
    url?: string;
    alt?: string;
    file?: File;
}

export default function CompanyPage(): JSX.Element {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [dragOver, setDragOver] = useState(false);
    const [image, setImage] = useState<ImageData | null>(null);
    // const [isShowDetail, setIsShowDetail] = useState(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    const {
        data,
        setData,
        post,
        reset,
        errors,
        processing,
        recentlySuccessful,
    } = useForm<CompanyDetail>({
        client_id: '',
        name: '',
        status: '',
        legal_client_name: '',
        parent_id: null,
        brand: '',
        address_1: '',
        address_2: '',
        city: '',
        state: '',
        zip_code: '',
        country: '',
        phone_number: '',
        email: '',
        fax: '',
        site: '',
        is_equal_ship: false,
        is_onboarding: false,
        is_vip: false,
        image: null as File | null,
        packing_slip_logo: null as File | null,
    });

    const handleFileSelect = (files: FileList | null) => {
        if (!files || files.length === 0) return;
        const file = files[0];
        if (file.type.startsWith('image/')) {
            const imageUrl = URL.createObjectURL(file);
            setImage({ url: imageUrl, alt: file.name, file });
            setData('image', file);
        }
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleFileSelect(e.target.files);
        e.target.value = '';
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        handleFileSelect(e.dataTransfer.files);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
    };

    const removeImage = () => {
        setImage(null);
        setData('image', null);
    };

    const getBrands = () => {
        setLoading(true);
        setError('');
        fetch('/api/companies')
            .then((res) => res.json())
            .then((data: Company[]) => {
                setCompanies(data)
                setLoading(false);
            })

            .catch((err) => {
                console.error('Error fetching roles data:', err);
                setError('Failed to fetch roles data');
                setLoading(false);
            });
    };

    useEffect(() => {
        getBrands();
    }, []);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('companies.store'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                setImage(null);
                reset()
            },
        });
    };

    if (error) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <SettingsLayout>
                    <div className="flex items-center justify-center py-12">
                        <p className="text-red-500">{error}</p>
                    </div>
                </SettingsLayout>
            </AppLayout>
        );
    }

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="bg-grey-50 flex items-center gap-2 px-4 pt-3">
                <IconComponent className="h-5 w-5 text-black dark:text-white" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <SettingsLayout>
                <div className="space-y-6">
                    <Head title="Brand Settings" />
                    <form onSubmit={handleSubmit}>
                        <div className="mx-auto w-full max-w-5xl space-y-6 rounded-md border border-border bg-white p-4 shadow-sm lg:col-span-4 dark:bg-black">
                            <HeadingSmall title="Brand Settings" />

                            <div className="rounded-lg border p-4 dark:bg-gray-800">
                                <div className="grid w-full grid-cols-12 gap-4">
                                    {/* Logo Upload Section */}
                                    <div
                                        className={`col-span-12 cursor-pointer rounded-md border border-dashed bg-gray-50 p-6 text-center transition-colors dark:bg-gray-900 ${
                                            dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                                        }`}
                                        onDrop={handleDrop}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        {image ? (
                                            <div className="relative mx-auto h-40 w-40">
                                                <img
                                                    src={image.url}
                                                    alt={image.alt || 'Company logo'}
                                                    className="h-full w-full rounded-md object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeImage();
                                                    }}
                                                    className="absolute top-1 right-1 aspect-square h-7 rounded-full bg-theme-primary text-xs text-white shadow hover:bg-theme-primary-opacity"
                                                    title="Remove image"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center space-y-2">
                                                <PlusIcon className="rounded-lg bg-primary/30 text-theme-primary" />
                                                <div>
                                                    <p className="text-lg font-medium">
                                                        Upload Company Logo
                                                        <span className="text-red-500">*</span>
                                                    </p>
                                                    <p className="text-sm text-gray-500">JPG or PNG</p>
                                                </div>
                                            </div>
                                        )}
                                        <InputError message={errors.image} />
                                    </div>

                                    {/* Client ID */}
                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="client_id" className="dark:text-white">
                                            Client ID <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="client_id"
                                            value={data.client_id}
                                            onChange={(e) => setData('client_id', e.target.value)}
                                            type="text"
                                            autoComplete="client-id"
                                            placeholder="Enter client ID"
                                        />
                                        <InputError message={errors.client_id} />
                                    </div>

                                    {/* Client Name */}
                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="name" className="dark:text-white">
                                            Client Name
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            type="text"
                                            autoComplete="client-name"
                                            placeholder="Enter client name"
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    {/* Status */}
                                    <div className="col-span-12">
                                        <Label htmlFor="status" className="dark:text-white">
                                            Status
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <Select value={data.status} onValueChange={(value) => setData('status', value)} disabled={processing}>
                                            <SelectTrigger id="status">
                                                <SelectValue placeholder="Select a status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Active">Active</SelectItem>
                                                <SelectItem value="Inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <InputError message={errors.status} />
                                    </div>

                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="legal_client_name" className="dark:text-white">
                                            Legal Client Name
                                        </Label>
                                        <Input
                                            id="legal_client_name"
                                            value={data.legal_client_name}
                                            onChange={(e) => setData('legal_client_name', e.target.value)}
                                            type="text"
                                            placeholder="Enter legal name"
                                        />
                                        <InputError message={errors.legal_client_name} />
                                    </div>

                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="parent_id">Parent Company</Label>
                                        <Select
                                            value={data.parent_id?.toString() ?? ''}
                                            onValueChange={(value) => setData('parent_id', value)}
                                            disabled={processing}>
                                            <SelectTrigger id="parent_id">
                                                <SelectValue placeholder="Select a company" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {companies.map((company: Company) => (
                                                    <SelectItem key={company.id} value={company.id.toString()}>
                                                        {company.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <InputError message={errors.parent_id} />
                                    </div>

                                    <div className="col-span-12">
                                        <Label htmlFor="brand" className="dark:text-white">
                                            Brand Category
                                        </Label>
                                        <Select value={data.brand} onValueChange={(value) => setData('brand', value)} disabled={processing}>
                                            <SelectTrigger id="brand">
                                                <SelectValue placeholder="Select a brand" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="apparel">Apparel & Fashion</SelectItem>
                                                <SelectItem value="technology">Technology</SelectItem>
                                                <SelectItem value="retail">Retail</SelectItem>
                                                <SelectItem value="healthcare">Healthcare</SelectItem>
                                                <SelectItem value="finance">Finance</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <InputError message={errors.brand} />
                                    </div>

                                    {/* Address Section */}
                                    <div className="col-span-12">
                                        <Label className="mb-1 block text-sm font-medium dark:text-white">Address</Label>
                                        <div className="space-y-2">
                                            <Input
                                                id="address_1"
                                                value={data.address_1}
                                                onChange={(e) => setData('address_1', e.target.value)}
                                                type="text"
                                                placeholder="Address line 1"
                                            />
                                            <InputError message={errors.address_1} />

                                            <Input
                                                id="address_2"
                                                value={data.address_2}
                                                onChange={(e) => setData('address_2', e.target.value)}
                                                type="text"
                                                placeholder="Address line 2"
                                            />
                                            <InputError message={errors.address_2} />

                                            <div className="flex flex-col gap-2 md:flex-row">
                                                <div className="flex-1">
                                                    <Input
                                                        id="city"
                                                        value={data.city}
                                                        onChange={(e) => setData('city', e.target.value)}
                                                        type="text"
                                                        placeholder="City"
                                                    />
                                                    <InputError message={errors.city} />
                                                </div>
                                                <div className="flex-1">
                                                    <Input
                                                        id="state"
                                                        value={data.state}
                                                        onChange={(e) => setData('state', e.target.value)}
                                                        type="text"
                                                        placeholder="State"
                                                    />
                                                    <InputError message={errors.state} />
                                                </div>
                                                <div className="flex-1">
                                                    <Input
                                                        id="zip_code"
                                                        value={data.zip_code}
                                                        onChange={(e) => setData('zip_code', e.target.value)}
                                                        type="text"
                                                        placeholder="Zipcode"
                                                    />
                                                    <InputError message={errors.zip_code} />
                                                </div>
                                            </div>

                                            <Input
                                                id="country"
                                                value={data.country}
                                                onChange={(e) => setData('country', e.target.value)}
                                                type="text"
                                                placeholder="Country"
                                            />
                                            <InputError message={errors.country} />
                                        </div>
                                    </div>

                                    {/* Contact Information */}
                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="phone_number" className="dark:text-white">
                                            Phone
                                        </Label>
                                        <Input
                                            id="phone_number"
                                            value={data.phone_number}
                                            onChange={(e) => setData('phone_number', e.target.value)}
                                            type="text"
                                            placeholder="Phone number"
                                        />
                                        <InputError message={errors.phone_number} />
                                    </div>

                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="email" className="dark:text-white">
                                            Email
                                        </Label>
                                        <Input
                                            id="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            type="email"
                                            placeholder="Email address"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="fax" className="dark:text-white">
                                            Fax
                                        </Label>
                                        <Input
                                            id="fax"
                                            value={data.fax}
                                            onChange={(e) => setData('fax', e.target.value)}
                                            type="text"
                                            placeholder="Fax number"
                                        />
                                        <InputError message={errors.fax} />
                                    </div>

                                    <div className="col-span-12 md:col-span-6">
                                        <Label htmlFor="site" className="dark:text-white">
                                            Website
                                        </Label>
                                        <Input
                                            id="site"
                                            value={data.site}
                                            onChange={(e) => setData('site', e.target.value)}
                                            type="text"
                                            placeholder="Website URL"
                                        />
                                        <InputError message={errors.site} />
                                    </div>

                                    {/* Boolean Fields */}
                                    <div className="col-span-12 flex items-center justify-between rounded-sm bg-gray-50 p-1 px-2 dark:bg-gray-900">
                                        <Label htmlFor="is_equal_ship" className="text-sm">
                                            Equal to Ship From Address
                                        </Label>

                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm text-gray-700 dark:text-gray-300">No</span>

                                            {/* Toggle */}
                                            <label htmlFor="is_equal_ship" className="relative inline-block h-6 w-11">
                                                <input
                                                    type="checkbox"
                                                    id="is_equal_ship"
                                                    checked={data.is_equal_ship}
                                                    onChange={(e) => setData('is_equal_ship', e.target.checked)}
                                                    className="peer sr-only"
                                                />
                                                <div className="h-full w-full rounded-full bg-gray-600 transition-colors duration-300 peer-checked:bg-theme-primary"></div>
                                                <div className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 peer-checked:translate-x-5"></div>
                                            </label>

                                            <span className="text-sm text-gray-700 dark:text-gray-300">Yes</span>
                                        </div>

                                        <InputError message={errors.is_equal_ship} />
                                    </div>

                                    <div className="col-span-12 flex items-center justify-between rounded-sm bg-gray-50 p-1 px-2 dark:bg-gray-900">
                                        <Label htmlFor="is_onboarding" className="text-sm">
                                            Onboarding
                                        </Label>

                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm text-gray-700 dark:text-gray-300">No</span>

                                            {/* Toggle */}
                                            <label htmlFor="is_onboarding" className="relative inline-block h-6 w-11">
                                                <input
                                                    type="checkbox"
                                                    id="is_onboarding"
                                                    checked={data.is_onboarding}
                                                    onChange={(e) => setData('is_onboarding', e.target.checked)}
                                                    className="peer sr-only"
                                                />
                                                <div className="h-full w-full rounded-full bg-gray-600 transition-colors duration-300 peer-checked:bg-theme-primary"></div>
                                                <div className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 peer-checked:translate-x-5"></div>
                                            </label>

                                            <span className="text-sm text-gray-700 dark:text-gray-300">Yes</span>
                                        </div>

                                        <InputError message={errors.is_onboarding} />
                                    </div>

                                    <div className="col-span-12 flex items-center justify-between rounded-sm bg-gray-50 p-1 px-2 dark:bg-gray-900">
                                        <Label htmlFor="is_vip" className="text-sm">
                                            VIP
                                        </Label>

                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm text-gray-700 dark:text-gray-300">No</span>

                                            {/* Toggle */}
                                            <label htmlFor="is_vip" className="relative inline-block h-6 w-11">
                                                <input
                                                    type="checkbox"
                                                    id="is_vip"
                                                    checked={data.is_vip}
                                                    onChange={(e) => setData('is_vip', e.target.checked)}
                                                    className="peer sr-only"
                                                />
                                                <div className="h-full w-full rounded-full bg-gray-600 transition-colors duration-300 peer-checked:bg-theme-primary"></div>
                                                <div className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 peer-checked:translate-x-5"></div>
                                            </label>

                                            <span className="text-sm text-gray-700 dark:text-gray-300">Yes</span>
                                        </div>

                                        <InputError message={errors.is_vip} />
                                    </div>

                                    {/* Packing Slip Logo Component */}
                                    <PackingSlipLogo data={data} setData={setData} />
                                    {/* </> */}
                                    {/* )} */}

                                    {/* Action Buttons */}
                                    <div className="col-span-12 flex items-center justify-end space-x-3">
                                        <Link
                                            href="/dashboard"
                                            className="rounded-md bg-theme-secondary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-secondary-opacity"
                                        >
                                            Cancel
                                        </Link>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-md bg-theme-primary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-primary-opacity disabled:opacity-50"
                                        >
                                            {processing ? 'Saving...' : 'Save Company'}
                                        </button>
                                    </div>

                                    {recentlySuccessful && (
                                        <div className="col-span-12">
                                            <p className="text-right font-medium text-green-600">Saved successfully!</p>
                                        </div>
                                    )}
                                </div>
                                <input type="file" accept="image/*" hidden ref={fileInputRef} onChange={handleFileInputChange} />
                            </div>
                        </div>
                    </form>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
