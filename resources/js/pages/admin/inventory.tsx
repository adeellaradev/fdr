import { Breadcrumbs } from '@/components/breadcrumbs';
import FilterBar, { FilterOption, SortCriteriaOption, SortDirection } from '@/components/filter-bar';
import Pagination from '@/components/pagination';
import Table from '@/components/table';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toaster-provider';
import { useNavVisibility } from '@/hooks/use-nav-visibility';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { PaginationMeta } from '@/types/pagination';
import { ProductApiResponse } from '@/types/product';
import { Head, Link } from '@inertiajs/react';
import { InventoryIcon } from '@shopify/polaris-icons';
import { SettingsIcon } from 'lucide-react';
import { JSX, useEffect, useState } from 'react';

// Type for a single product
interface Product {
    id: number;
    title: string;
    description?: string;
    price?: number;
    shop_url?: number;
    name?: string;
    image_url?: string;
    status?: string;
    inventory_quantity?: number;
    created_at?: string;
    updated_at?: string;
}

type InventoryFilterType = 'all';
type InventorySortCriteria = 'title' | 'price' | 'inventory_quantity' | 'updated_at_shopify';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Inventory',
        href: '/inventory',
        icon: InventoryIcon,
    },
];

export default function Products(): JSX.Element {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [activeFilter, setActiveFilter] = useState<InventoryFilterType>('all');
    const [sortCriteria, setSortCriteria] = useState<InventorySortCriteria>('updated_at_shopify');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [syncing, setSyncing] = useState<boolean>(false);
    const [pagination, setPagination] = useState<PaginationMeta>({
        current_page: 1,
        first_page_url: '',
        from: 0,
        last_page: 1,
        last_page_url: '',
        links: [],
        next_page_url: null,
        path: '',
        per_page: 10,
        prev_page_url: null,
        to: 0,
        total: 0,
    });
    const { showToast } = useToast();
    const { canView } = useNavVisibility();

    const fetchProducts = () => {
        setLoading(true);
        fetch(
            `/api/products?page=${currentPage}&search=${searchTerm}&status=${activeFilter}&sort_by=${sortCriteria}&sort_direction=${sortDirection}`,
        )
            .then((res) => res.json())
            .then((response: ProductApiResponse) => {
                if (!response.data?.error) {
                    const { data, ...paginationMeta } = response.data;
                    setProducts(data);
                    setPagination(paginationMeta as PaginationMeta);
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching products:', err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchProducts();
    }, [currentPage, searchTerm, sortCriteria, sortDirection]);

    const handleSync = async () => {
        setSyncing(true);
        try {
            const response = await fetch('/shopify/products');
            const result = await response.json();

            if (response.ok) {
                showToast({
                    title: 'Inventory Synced',
                    description: 'Inventory synced successfully!',
                    variant: 'default',
                });
                fetchProducts();
            } else {
                showToast({
                    title: 'Sync Failed',
                    description: result.message || 'Unknown error',
                    variant: 'destructive',
                });
            }
        } catch (error) {
            console.error('Sync error:', error);
            showToast({
                title: 'Sync Error',
                description: 'An error occurred while syncing inventory.',
                variant: 'destructive',
            });
        } finally {
            setSyncing(false);
        }
    };

    // Filter options and sort options
    const filterOptions: FilterOption<InventoryFilterType>[] = [{ key: 'all', label: 'All', count: pagination.total }];

    const sortCriteriaOptions: SortCriteriaOption<InventorySortCriteria>[] = [
        { key: 'title', label: 'Title' },
        { key: 'price', label: 'Price' },
        { key: 'inventory_quantity', label: 'Stock' },
        { key: 'updated_at_shopify', label: 'Updated' },
    ];

    // Apply search filter, then sorting
    const totalPages = Math.ceil(pagination.total / pagination.per_page);

    const handleSort = (sortKey: string, direction: 'asc' | 'desc') => {
        setSortCriteria(sortKey as InventorySortCriteria);
        setSortDirection(direction);
    };

    const columns = [
        {
            label: 'Image',
            render: (item: Product) =>
                item.image_url ? (
                    <img src={item.image_url} alt={item.title} className="h-10 w-10 rounded object-cover" />
                ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded bg-gray-200">
                        <span className="text-xs text-gray-400">No Image</span>
                    </div>
                ),
            width: '4%',
        },
        {
            label: 'Title',
            key: 'title',
            sortable: true,
            sortKey: 'title',
            width: '26%',
        },
        { label: 'Store', key: 'shop_url', width: '17.5%' },
        {
            label: 'Price',
            sortable: true,
            sortKey: 'price',
            render: (item: Product) => `$${item.price ?? 0}`,
            width: '17.5%'
        },
        {
            label: 'Inventory',
            sortable: true,
            sortKey: 'inventory_quantity',
            render: (item: Product) => item.inventory_quantity ?? 0,
            width: '17.5%'
        },
        canView('products.edit') && {
            label: 'Actions',
            render: (item: Product) => (
                <Link href={`/inventory/${item.id}`}>
                    <Button className="bg-theme-primary text-white hover:bg-theme-primary-opacity" variant="outline" size="sm">
                        View Details
                    </Button>
                </Link>
            ),
        },
    ].filter(Boolean);

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Inventory" />

            <div className="px-6">
                <div className="flex items-center justify-between">
                    <div className="bg-grey-50 flex items-center gap-2 py-4">
                        <IconComponent className="h-6 w-6 fill-black dark:fill-white" />
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                    {canView('products.sync') && (
                        <div className="flex gap-2">
                            <button
                                onClick={handleSync}
                                disabled={syncing}
                                className="h-7 rounded-md bg-theme-secondary px-3 py-1.5 text-xs text-white shadow hover:bg-theme-secondary-opacity disabled:opacity-50"
                            >
                                {syncing ? 'Syncing...' : 'Sync'}
                            </button>
                        </div>
                    )}
                </div>

                <FilterBar<InventoryFilterType, InventorySortCriteria>
                    filterOptions={filterOptions}
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                    sortCriteriaOptions={sortCriteriaOptions}
                    sortCriteria={sortCriteria}
                    sortDirection={sortDirection}
                    onSortCriteriaChange={setSortCriteria}
                    onSortDirectionChange={setSortDirection}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Search inventory..."
                    resultsCount={pagination.total}
                    itemName="items"
                    showFilters={true}
                    showSorting={false}
                />

                <div className="overflow-y-scroll rounded-bl-xl rounded-br-xl border border-gray-200 shadow lg:overflow-hidden dark:border-gray-700">
                    <Table
                        columns={columns}
                        data={products}
                        loading={loading}
                        sortBy={sortCriteria}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                    />
                </div>

                {pagination.total > pagination.per_page && (
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                )}

                {pagination.total === 0 && !loading && (
                    <div className="py-8 text-center text-gray-500">
                        <p className="text-lg">No inventory items found</p>
                        <p className="mt-2 text-sm">
                            {searchTerm
                                ? 'Try adjusting your search criteria.'
                                : 'Inventory items will appear here once they are synced from Shopify.'}
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
