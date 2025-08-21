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
import { Product, ProductApiResponse } from '@/types/product';
import { Head, Link } from '@inertiajs/react';
import { ProductIcon } from '@shopify/polaris-icons';
import { SettingsIcon } from 'lucide-react';
import { JSX, useEffect, useState } from 'react';
import { ImportResponse, ProductImportModal } from '@/components/product-import-modal';
import ImportResponseSummary from '@/components/import-response-summary';
// Type for a single product

type ProductFilterType = 'all' | 'active' | 'draft' | 'archived';
type ProductSortCriteria = 'title' | 'price' | 'status' | 'inventory_quantity' | 'product_id';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Products',
        href: '/products',
        icon: ProductIcon,
    },
];

export default function Products(): JSX.Element {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [activeFilter, setActiveFilter] = useState<ProductFilterType>('all');
    const [sortCriteria, setSortCriteria] = useState<ProductSortCriteria>('product_id');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [syncing, setSyncing] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [importResponse, setImportResponse] = useState<ImportResponse | null>(null);
    const [statusCount, setStatusCount] = useState({
        all: 0,
        active: 0,
        draft: 0,
        archived: 0,
    });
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
                if (!response.data.error) {
                    const { data, ...paginationMeta } = response.data;
                    setProducts(data);
                    setPagination(paginationMeta as PaginationMeta);
                    setStatusCount(response.status_counts);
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
    }, [currentPage, searchTerm, activeFilter, sortCriteria, sortDirection]);

    const handleSync = async () => {
        setSyncing(true);
        try {
            const response = await fetch('/shopify/products');
            const result = await response.json();

            if (response.ok) {
                showToast({
                    title: 'Products Synced',
                    description: 'Products synced successfully!',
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
                description: 'An error occurred while syncing products.',
                variant: 'destructive',
            });
        } finally {
            setSyncing(false);
        }
    };

    // Calculate counts for each filter
    const getFilterCounts = (): Record<ProductFilterType, number> => {
        return {
            all: Object.values(statusCount).reduce((sum, count) => sum + count, 0),
            active: statusCount.active || 0,
            draft: statusCount.draft || 0,
            archived: statusCount.archived || 0,
        };
    };

    const filterCounts = getFilterCounts();

    const filterOptions: FilterOption<ProductFilterType>[] = [
        { key: 'all', label: 'All', count: filterCounts.all },
        { key: 'active', label: 'Active', count: filterCounts.active },
        { key: 'draft', label: 'Draft', count: filterCounts.draft },
        { key: 'archived', label: 'Archived', count: filterCounts.archived },
    ];

    const sortCriteriaOptions: SortCriteriaOption<ProductSortCriteria>[] = [
        { key: 'title', label: 'Title' },
        { key: 'price', label: 'Price' },
        { key: 'status', label: 'Status' },
        { key: 'inventory_quantity', label: 'Inventory' },
    ];

    const totalPages = Math.ceil(pagination.total / pagination.per_page);

    const handleSort = (sortKey: string, direction: 'asc' | 'desc') => {
        setSortCriteria(sortKey as ProductSortCriteria);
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
                        <span className="p-2 text-xs text-gray-400">No Image</span>
                    </div>
                ),
            width: '40px',
        },
        {
            label: 'Product',
            sortable: true,
            sortKey: 'title',
            render: (item: Product) => (
                <div>
                    <div className="font-medium">{item.title}</div>
                    <div className="max-w-xs truncate text-sm text-gray-500">{item.description || 'No description'}</div>
                </div>
            ),
            width: '288px',
        },
        {
            label: 'Status',
            sortable: true,
            sortKey: 'status',
            render: (item: Product) => (
                <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${
                        item.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : item.status === 'draft'
                              ? 'bg-blue-100 text-blue-800'
                              : item.status === 'archived'
                                ? 'bg-gray-100 text-gray-800'
                                : 'bg-gray-100 text-gray-800'
                    }`}
                >
                    {item.status || 'unknown'}
                </span>
            ),
            width: '224px',
        },
        {
            label: 'Inventory',
            sortable: true,
            sortKey: 'inventory_quantity',
            render: (item: Product) => (
                <div>
                    <div className="font-medium">{item.inventory_quantity !== undefined ? `${item.inventory_quantity} in stock` : 'N/A'}</div>
                    {item.inventory_quantity !== undefined && (
                        <div className="text-sm text-gray-500">{item.inventory_quantity > 0 ? 'Available' : 'Out of stock'}</div>
                    )}
                </div>
            ),
            width: '298px',
        },
        {
            label: 'Category',
            render: (item: Product) => <span className="text-gray-500">Uncategorized</span>,
            width: '240px',
        },
        { label: 'Store', key: 'shop_url', width: '228px' },
        {
            label: 'Price',
            sortable: true,
            sortKey: 'price',
            render: (item: Product) => `$${item.price ?? 0}`,
            width: '228px'
        },
        canView('products.edit') && {
            label: 'Actions',
            render: (item: Product) => (
                <Link href={`/products/${item.id}`}>
                    <Button className="bg-theme-primary text-white hover:bg-theme-primary-opacity" variant="outline" size="sm">
                        View Details
                    </Button>
                </Link>
            ),
            width: '228px'
        },
    ].filter(Boolean);

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    const handleCloseModal = () => {
        setIsModalOpen(false)
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="px-6">
                <div className="flex items-center justify-between">
                    <div className="bg-grey-50 flex items-center gap-2 py-4">
                        <IconComponent className="h-6 w-6 fill-black dark:fill-white" />
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>

                    {importResponse && <ImportResponseSummary response={importResponse} />}

                    <div className="flex gap-2">
                        <Link href="">
                            <Button size="md" className="bg-theme-secondary text-white hover:bg-theme-secondary-opacity hover:text-white">
                                Export
                            </Button>
                        </Link>
                        <Button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            size="md"
                            className="bg-theme-secondary text-white hover:bg-theme-secondary-opacity hover:text-white"
                        >
                            Import
                        </Button>
                        {canView('products.create') && (
                            <Link href="/products/create">
                                <Button size="md" className="bg-theme-primary text-white hover:bg-theme-primary-opacity">
                                    Add product
                                </Button>
                            </Link>
                        )}

                        {canView('products.sync') && (
                            <button
                                onClick={handleSync}
                                disabled={syncing}
                                className="rounded-md bg-theme-secondary px-3 py-1.5 text-xs text-white shadow hover:bg-theme-secondary-opacity disabled:opacity-50"
                            >
                                {syncing ? 'Syncing...' : 'Sync'}
                            </button>
                        )}
                    </div>
                </div>

                <FilterBar<ProductFilterType, ProductSortCriteria>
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
                    searchPlaceholder="Search products..."
                    resultsCount={pagination.total}
                    itemName="products"
                    showSorting={false}
                />

                <div className="overflow-y-scroll rounded-br-xl rounded-bl-xl border border-gray-200 shadow lg:overflow-hidden dark:border-gray-700">
                    <Table
                        columns={columns}
                        data={products}
                        loading={loading}
                        sortBy={sortCriteria}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                    />
                </div>

                {pagination.total > pagination?.per_page && (
                    <Pagination currentPage={pagination.current_page} totalPages={totalPages} onPageChange={setCurrentPage} />
                )}

                {pagination.total === 0 && !loading && (
                    <div className="py-8 text-center text-gray-500">
                        <p className="text-lg">No products found</p>
                        <p className="mt-2 text-sm">
                            {searchTerm
                                ? 'Try adjusting your search criteria or filter selection.'
                                : activeFilter !== 'all'
                                  ? `No ${activeFilter} products found.`
                                  : 'Products will appear here once they are synced from Shopify.'}
                        </p>
                    </div>
                )}
            </div>

            <ProductImportModal isOpen={isModalOpen} onClose={handleCloseModal} onResponse={(res: ImportResponse) => setImportResponse(res)} />
        </AppLayout>
    );
}
