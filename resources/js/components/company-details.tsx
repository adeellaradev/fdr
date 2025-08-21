import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, Theme } from '@radix-ui/themes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link, useForm } from '@inertiajs/react';
import { ChevronDown, ChevronUp, PlusIcon, Search } from 'lucide-react';
import React, { FormEventHandler, JSX, useEffect, useRef, useState } from 'react';
import PackingSlipLogo from '@/components/packing-slip-logo';
import '@radix-ui/themes/styles.css';

interface ImageData {
    id?: string;
    url?: string;
    file?: File;
}

interface CompanyDetail {
    client_id: string;
    client_name: string;
    status: string;
    legal_client_name: string;
    parent_company: string;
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
    is_equal_ship: boolean | string;
    is_onboarding: boolean | string;
    is_vip: boolean | string;
    image: File | null;
    packing_slip_logo: File | null;

    [key: string]: any;
}

interface Company {
    id: number;
    name: string;
    details: CompanyDetail;
}

export default function CompanyDetails({ company }: { company: Company }): JSX.Element {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);
    const [image, setImage] = useState<ImageData | null>(null);
    const [isShowDetail, setIsShowDetail] = useState(false);

    const {
        data,
        setData,
        put,
        errors,
        processing,
        recentlySuccessful,
    } = useForm<CompanyDetail>({
        client_id: '',
        client_name: '',
        status: '',
        legal_client_name: '',
        parent_company: '',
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
        is_equal_ship: '',
        is_onboarding: '',
        is_vip: '',
        image: null,
        packing_slip_logo: null,
    });

    useEffect(() => {
        if (company?.details) {
            const details = company.details;

            setData({
                client_id: details.client_id ?? '',
                client_name: details.client_name ?? '',
                status: details.status ?? '',
                legal_client_name: details.legal_client_name ?? '',
                parent_company: details.parent_company ?? '',
                brand: details.brand ?? '',
                address_1: details.address_1 ?? '',
                address_2: details.address_2 ?? '',
                city: details.city ?? '',
                state: details.state ?? '',
                zip_code: details.zip_code ?? '',
                country: details.country ?? '',
                phone_number: details.phone_number ?? '',
                email: details.email ?? '',
                fax: details.fax ?? '',
                site: details.site ?? '',
                is_equal_ship: details.is_equal_ship ?? '',
                is_onboarding: details.is_onboarding ?? '',
                is_vip: details.is_vip ?? '',
                image: null,
                packing_slip_logo: null,
            });
        }
    }, [company]);

    const handleFileSelect = (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const file = files[0];
        if (file.type.startsWith('image/')) {
            const imageUrl = URL.createObjectURL(file);
            setImage({
                url: imageUrl,
                alt: file.name,
            });
            setData('image', imageUrl);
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
        setData('image', '');
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('companies.update'), {
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="py-6" encType='multipart/form-data'>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7">
                <div className="w-full md:col-span-4 space-y-6 rounded-md border border-border bg-background p-4 shadow-sm">
                    <HeadingSmall title="Create New Company" />

                    <div className="rounded-lg border p-4 bg-gray-800">
                        <div className="mb-4 flex items-center justify-between">
                            <div className="grid w-full grid-cols-12 gap-4">
                                <div
                                    className={`col-span-12 cursor-pointer border border-dashed border-gray-300 dark:border-gray-700 rounded-md p-6 text-center transition-colors bg-gray-50 dark:bg-gray-900 ${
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
                                                alt={image.alt || 'Uploaded logo'}
                                                className="h-full w-full rounded-md object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removeImage();
                                                }}
                                                className="absolute top-1 right-1 rounded-full bg-red-500 p-1 text-white shadow hover:bg-red-600"
                                                title="Remove image"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center space-y-2">
                                            <PlusIcon className="rounded-lg bg-primary text-gray-400" />
                                            <div>
                                                <p className="text-lg font-medium">Upload logo</p>
                                                <p className="text-sm text-gray-500">JPG or PNG </p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Client ID */}
                                <div className="col-span-12 md:col-span-6">
                                    <Label htmlFor="client_id">Client ID</Label>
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
                                    <Label htmlFor="client_name">Client Name</Label>
                                    <Input
                                        id="client_name"
                                        value={data.client_name}
                                        onChange={(e) => setData('client_name', e.target.value)}
                                        type="text"
                                        autoComplete="client-name"
                                        placeholder="Enter client name"

                                    />
                                    <InputError message={errors.client_name} />
                                </div>
                                <div className="col-span-12">
                                    <Label htmlFor="status">Status</Label>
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

                                {/* Toggle Button for Details */}
                                <div className="col-span-12 text-center">
                                    <button
                                        type="button"
                                        className="inline-flex items-center border px-3 py-1.5 text-sm font-medium text-white bg-black hover:bg-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:outline-none"
                                        onClick={() => setIsShowDetail(!isShowDetail)}
                                    >
                                        {isShowDetail ? (
                                            <>
                                                <ChevronUp className="mr-1 h-4 w-4" />
                                                Hide Details
                                            </>
                                        ) : (
                                            <>
                                                <ChevronDown className="mr-1 h-4 w-4" />
                                                View All Details
                                            </>
                                        )}
                                    </button>
                                </div>

                                {isShowDetail && (
                                    <>
                                        {/* <div className="col-span-12 md:col-span-6">
                                            <Label htmlFor="status">Status</Label>
                                            <Select value={data.status}
                                                    onValueChange={(value) => setData('status', value)}
                                                    disabled={processing}>
                                                <SelectTrigger id="brand">
                                                    <SelectValue placeholder="Select a brand" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Fo">Fo</SelectItem>
                                                    <SelectItem value="Tech">Tech</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <InputError message={errors.status} />
                                        </div> */}

                                        <div className="col-span-12 md:col-span-6">
                                            <Label htmlFor="legal_client_name">Legal Client Name</Label>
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
                                            <Label htmlFor="parent_company">Parent Company</Label>
                                            <Input
                                                id="parent_company"
                                                value={data.parent_company}
                                                onChange={(e) => setData('parent_company', e.target.value)}
                                                type="text"
                                                placeholder="Enter parent company"

                                            />
                                            <InputError message={errors.parent_company} />
                                        </div>

                                        <div className="col-span-12">
                                            <Label htmlFor="brand">Brand Category</Label>
                                            <Select value={data.brand}
                                                    onValueChange={(value) => setData('brand', value)}
                                                    disabled={processing}>
                                                <SelectTrigger id="brand">
                                                    <SelectValue placeholder="Select a brand" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="apparel">Apparel & Fashion</SelectItem>
                                                    <SelectItem value="technology">Technology</SelectItem>
                                                    <SelectItem value="retail">Retail</SelectItem>
                                                    <SelectItem value="healthcare">HealthCare</SelectItem>
                                                    <SelectItem value="finance">Finance</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <InputError message={errors.brand} />
                                        </div>

                                        <div className="col-span-12">
                                            <Label className="mb-1 block text-sm font-medium text-white">Address</Label>
                                            <div className="space-y-2">
                                                {/* Address Line 1 */}
                                                <Input
                                                    id="address_1"
                                                    value={data.address_1}
                                                    onChange={(e) => setData('address_1', e.target.value)}
                                                    type="text"
                                                    placeholder="Address line 1"
                                                />
                                                <InputError message={errors.address_1} />

                                                {/* Address Line 2 */}
                                                <Input
                                                    id="address_2"
                                                    value={data.address_2}
                                                    onChange={(e) => setData('address_2', e.target.value)}
                                                    type="text"
                                                    placeholder="Address line 2"
                                                />
                                                <InputError message={errors.address_2} />

                                                {/* City, State, Zipcode */}
                                                <div className="flex flex-col md:flex-row gap-2">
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

                                        <div className="col-span-12 md:col-span-6">
                                            <Label htmlFor="phone_number">Phone</Label>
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
                                            <Label htmlFor="email">Email</Label>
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
                                            <Label htmlFor="fax">Fax</Label>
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
                                            <Label htmlFor="site">Website</Label>
                                            <Input
                                                id="site"
                                                value={data.site}
                                                onChange={(e) => setData('site', e.target.value)}
                                                type="text"
                                                placeholder="Website URL"
                                                
                                            />
                                            <InputError message={errors.site} />
                                        </div>

                                        <div className="col-span-12 bg-gray-50 dark:bg-gray-900 p-1 rounded-sm flex items-center justify-between px-2">
                                            <Label htmlFor="is_equal_ship">Equal to Ship From Address</Label>
                                            <select
                                                id="is_equal_ship"
                                                value={data.is_equal_ship}
                                                onChange={(e) => setData('is_equal_ship', e.target.value)}
                                                className="border border-gray-700 rounded shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                            >
                                                <option value="0">N</option>
                                                <option value="1">Y</option>
                                            </select>
                                            <InputError message={errors.is_equal_ship} />
                                        </div>

                                        <div className="col-span-12 bg-gray-50 dark:bg-gray-900 p-1 rounded-sm flex items-center justify-between px-2">
                                            <Label htmlFor="is_onboarding">Onboarding</Label>
                                            <select
                                                id="is_onboarding"
                                                value={data.is_onboarding}
                                                onChange={(e) => setData('is_onboarding', e.target.value)}
                                                className="border border-gray-700 rounded shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                            >
                                                <option value="o">N</option>
                                                <option value="1">Y</option>
                                            </select>
                                            <InputError message={errors.is_onboarding} />
                                        </div>

                                        <div className="col-span-12 bg-gray-50 dark:bg-gray-900 p-1 rounded-sm flex items-center justify-between px-2">
                                            <Label htmlFor="is_vip">VIP</Label>
                                            <select
                                                id="is_vip"
                                                value={data.is_vip}
                                                onChange={(e) => setData('is_vip', e.target.value)}
                                                className="border border-gray-700 rounded  shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                            >
                                                <option value="0">N</option>
                                                <option value="1">Y</option>
                                            </select>
                                            <InputError message={errors.is_vip} />
                                        </div>

                                        <PackingSlipLogo data={data} setData={setData} />
                                    </>
                                )}

                                {/* Submit Button */}
                                <div className="col-span-12 flex items-center justify-end space-x-3">
                                    <Link
                                        href="/dashboard"
                                        className="rounded-md bg-gray-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gray-700"
                                    >
                                        Cancel
                                    </Link>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-md bg-green-600 px-6 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 disabled:opacity-50"
                                    >
                                        {processing ? 'Creating...' : 'Create Company'}
                                    </button>
                                </div>

                                {recentlySuccessful &&
                                    <p className="mt-2 text-right font-medium text-green-600">Saved successfully!</p>}
                            </div>
                            <input type="file" accept="image/*" hidden ref={fileInputRef}
                                   onChange={handleFileInputChange} />
                        </div>
                    </div>
                </div>
                <div className="w-full md:col-span-8 space-y-6 rounded-md border border-border bg-background p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <HeadingSmall title="Users(8)" />
                        
                        <div className="col-span-12 flex items-center justify-end space-x-3">
                            <button
                                className="rounded-md bg-gray-600 px-6 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gray-700 disabled:opacity-50"
                            >
                                Create API User
                            </button>

                            <button
                                className="rounded-md bg-green-600 px-6 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 disabled:opacity-50"
                            >
                                Create API User
                            </button>
                        </div>
                    </div>
                    
                    <div className="col-span-12 md:col-span-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
                            <Input
                            id="search"
                            type="text"
                            placeholder="Search users..."
                            className="pl-10"
                            />
                        </div>
                    </div>

                    <Table.Root>
                        <Table.Header>
                            <Table.Row className="h-14">
                            <Table.ColumnHeaderCell>#</Table.ColumnHeaderCell>
                            <Table.ColumnHeaderCell>User</Table.ColumnHeaderCell>
                            <Table.ColumnHeaderCell>Status</Table.ColumnHeaderCell>
                            <Table.ColumnHeaderCell>Full name</Table.ColumnHeaderCell>
                            <Table.ColumnHeaderCell>Email</Table.ColumnHeaderCell>
                            </Table.Row>
                        </Table.Header>

                        <Table.Body>
                            <Table.Row className="h-16">
                                <Table.Cell className="align-middle">1</Table.Cell>

                                <Table.Cell className="align-middle">
                                    <div className="flex items-center gap-2 h-full">
                                        <img
                                        src="..." // your avatar source
                                        alt="avatar"
                                        className="h-10 w-10 rounded-full object-cover"
                                        />
                                        <div className="flex flex-col justify-center">
                                        <h3 className="text-sm font-semibold">LHAGERMAN</h3>
                                        <p className="text-xs text-muted-foreground">Registered: Jan 15, 2023</p>
                                        </div>
                                    </div>
                                </Table.Cell>

                                <Table.Cell className="align-middle">
                                    <span className="bg-green-100 text-green-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded-full dark:bg-green-900 dark:text-green-300">
                                    Active
                                    </span>
                                </Table.Cell>

                                <Table.Cell className="align-middle">Lindsay Hagerman</Table.Cell>
                                <Table.Cell className="align-middle">lindsay@raincaper.com</Table.Cell>
                            </Table.Row>
                        </Table.Body>
                    </Table.Root>



                    

                
                </div>
            </div>
        </form>
    );
}

