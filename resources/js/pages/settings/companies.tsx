import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import RadixTableSkeleton from '@/components/ui/radixTableSkeleton';
import { useNavVisibility } from '@/hooks/use-nav-visibility';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem } from '@/types';
import { Brand } from '@/types/brand';
import { useThemeColors } from '@/types/use-theme';
import { Head, Link } from '@inertiajs/react';
import { Table } from '@radix-ui/themes';
import '@radix-ui/themes/styles.css';
import { Check, ChevronDown, PencilIcon, Search, SettingsIcon, Users } from 'lucide-react';
import { JSX, useEffect, useState } from 'react';
import EditParentBrand from '@/components/modals/edit-parent-brand';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Brands Settings',
        href: '/settings/companies',
        icon: Users,
    },
];

export default function BrandPage(): JSX.Element {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [activeBrand, setActiveBrand] = useState<string>('brands');
    const [loading, setLoading] = useState<boolean>(true);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [selectedParentBrand, setSelectedParentBrand] = useState<Brand|null>(null);
    const [error, setError] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');

    useThemeColors();

    const { canView } = useNavVisibility();

    const getBrands = () => {
        setError('');
        fetch('/api/companies')
            .then((res) => res.json())
            .then((data: Brand[]) => {
                setBrands(data);
            })
            .catch((err) => {
                console.error('Error fetching users data:', err);
                setError('Failed to fetch users data');
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        setLoading(true);
        getBrands();
    }, []);

    const items = [
        { value: 'brands', label: 'Manage Brands' },
        { value: 'brand_parents', label: 'Manage Brand Parents' },
    ];

    const statusColumn = (status: string) => {
        return (
            <div className="flex h-full items-center !px-3">
                <span
                    className={`me-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        status
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                    }`}
                >
                    {status ? 'Active' : 'Inactive'}
                </span>
            </div>
        );
    };

    const handleEdit = (brand: Brand) => {
        setSelectedParentBrand(brand);
        setIsModalOpen(true);
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setSelectedParentBrand(null);
    };

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <>
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="bg-grey-50 flex items-center gap-2 px-4 pt-3">
                    <IconComponent className="h-5 w-5 text-black dark:text-white" />
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
                <SettingsLayout>
                    <div className="space-y-6">
                        <Head title="User Settings" />

                        <form className="py-6">
                            <div className="w-full space-y-6 rounded-md border border-border p-4 shadow-sm dark:bg-black">
                                <div className="col-span-12 flex items-center justify-end space-x-3">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="flex items-center gap-2 rounded-md">
                                                Brands
                                                <ChevronDown className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-56">
                                            {items.map((item) => (
                                                <DropdownMenuItem
                                                    key={item.value}
                                                    onClick={() => setActiveBrand(item.value)}
                                                    className={`flex justify-between ${activeBrand === item.value ? 'bg-theme-primary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-primary-opacity' : ''}`}
                                                >
                                                    {item.label}
                                                    {activeBrand === item.value && <Check className="h-4 w-4" />}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    <button className="cursor-pointer rounded-md bg-theme-secondary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-secondary-opacity disabled:opacity-50">
                                        Export
                                    </button>
                                    {canView('fco-3pl.index') && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            asChild
                                            className={
                                                'cursor-pointer rounded-md bg-theme-primary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-primary-opacity disabled:opacity-50'
                                            }
                                        >
                                            <Link href="/settings/companies/create" prefetch>
                                                Add New Company
                                            </Link>
                                        </Button>
                                    )}
                                </div>

                                <div className="col-span-12 md:col-span-6">
                                    <div className="relative">
                                        <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                                        <Input
                                            id="search"
                                            type="text"
                                            placeholder="Search..."
                                            className="pl-10"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                {loading ? (
                                    <RadixTableSkeleton columns={7} rows={5} />
                                ) : (
                                    <Table.Root variant="surface" className="overflow-hidden !rounded-md">
                                        <Table.Header>
                                            <Table.Row className="cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-900/30">
                                                {activeBrand === 'brands' ? (
                                                    <>
                                                        <Table.ColumnHeaderCell className="w-12 !p-3">Client ID</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-52 !p-3">Client Name</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-36 !p-3">Parent Company</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-52 !p-3">Brand Category</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-[250px] !p-3">Owner</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-[250px] !p-3">Customer Since</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-[250px] !p-3">Customer For</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-[250px] !p-3">Status</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-[250px] !p-3">Action</Table.ColumnHeaderCell>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Table.ColumnHeaderCell className="w-52 !p-3">Parent Company ID</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-52 !p-3">Parent Company Name</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-[250px] !p-3">Status</Table.ColumnHeaderCell>
                                                        <Table.ColumnHeaderCell className="w-[250px] !p-3">Action</Table.ColumnHeaderCell>
                                                    </>
                                                )}
                                            </Table.Row>
                                        </Table.Header>

                                        <Table.Body>
                                            {activeBrand === 'brands' &&
                                                brands
                                                    .filter(
                                                        (brand) =>
                                                            brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                            brand.client_id.toLowerCase().includes(searchTerm.toLowerCase())
                                                    )
                                                    .map((brand) => (
                                                        <Table.Row
                                                            key={brand.id}
                                                            className="h-14 cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/30"
                                                        >
                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">{brand.client_id}</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">{brand.legal_client_name}</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">{brand.parent?.name}</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">{brand.brand}</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center px-3">—</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center px-3">—</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center px-3">—</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                {statusColumn(brand?.status)}
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">
                                                                    {/* Optional edit button */}
                                                                    {/* <Button size="sm" className="bg-theme-primary text-white hover:bg-theme-primary-opacity">
                                                                      <PencilIcon /> Edit
                                                                    </Button> */}
                                                                </div>
                                                            </Table.Cell>
                                                        </Table.Row>
                                                    ))}

                                            {activeBrand === 'brand_parents' &&
                                                brands
                                                    .filter(
                                                        (brand) =>
                                                            brand.parent?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                            brand.parent?.id?.toString().includes(searchTerm)
                                                    )

                                                    .map((brand) => (
                                                        <Table.Row
                                                            key={brand.id}
                                                            className="h-14 cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/30"
                                                        >
                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">{brand.parent?.client_id}</div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">
                                                                    {brand.parent?.legal_client_name}
                                                                </div>
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                {statusColumn(brand.parent?.status)}
                                                            </Table.Cell>

                                                            <Table.Cell className="align-middle">
                                                                <div className="flex h-full items-center !px-3">
                                                                    <Button
                                                                        type='button'
                                                                        onClick={() => handleEdit(brand)}
                                                                        size="sm"
                                                                        className="bg-theme-primary text-white hover:bg-theme-primary-opacity"
                                                                    >
                                                                        <PencilIcon /> Edit
                                                                    </Button>
                                                                </div>
                                                            </Table.Cell>
                                                        </Table.Row>
                                                    ))}

                                            {!loading && brands.length === 0 && (
                                                <Table.Row>
                                                    <Table.Cell colSpan={7} className="text-center align-middle">
                                                        <div className="flex h-24 items-center justify-center text-gray-500">No users found</div>
                                                    </Table.Cell>
                                                </Table.Row>
                                            )}
                                        </Table.Body>
                                    </Table.Root>
                                )}
                            </div>
                        </form>
                    </div>
                </SettingsLayout>
            </AppLayout>
            <EditParentBrand isOpen={isModalOpen} brand={selectedParentBrand as Brand} onClose={handleClose}/>
        </>
    );
}
