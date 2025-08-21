import React, { JSX, useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import Table from '@/components/table';
import FilterBar, { FilterOption, SortCriteriaOption, SortDirection } from '@/components/filter-bar';
import Pagination from '@/components/pagination';
import type { BreadcrumbItem } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@headlessui/react';
import { getCsrfToken } from '@/utils/csrf';
import { useToast } from '@/components/ui/toaster-provider';
import { SettingsIcon, ShoppingBag } from 'lucide-react';
import { OrderActionButton } from '@/components/ui/orderActionButton';
import { Order, OrderApiResponse, StatusCount } from '@/types/orders';
import { PaginationMeta } from '@/types/pagination';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { useNavVisibility } from '@/hooks/use-nav-visibility';
import { OrderIcon } from '@shopify/polaris-icons';

type OrderFilterType = 'all' | 'unfulfilled' | 'unpaid' | 'open' | 'archived';
type OrderSortCriteria = 'order_number' | 'total_price' | 'created_at_shopify';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Orders',
        href: '/orders',
        icon: OrderIcon,
    },
];

export default function Orders(): JSX.Element {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [activeFilter, setActiveFilter] = useState<OrderFilterType>('all');
    const [sortCriteria, setSortCriteria] = useState<OrderSortCriteria>('created_at_shopify');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [error, setError] = useState<string>('');
    const [statusCount, setStatusCount] = useState<StatusCount>({
        all_count: 0,
        unfulfilled: 0,
        archived: 0,
        open: 0,
        unpaid: 0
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

    const fetchOrders = () => {
        setLoading(true);
        setError('');
        fetch(`/api/orders?page=${currentPage}&search=${searchTerm}&status=${activeFilter}&sort_by=${sortCriteria}&sort_direction=${sortDirection}`)
            .then((res) => res.json())
            .then((response: OrderApiResponse) => {
                const { data, ...paginationMeta } = response.data;
                setOrders(data);
                setPagination(paginationMeta as PaginationMeta)
                setStatusCount(response.status_counts);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching orders:', err);
                setError('Failed to fetch orders');
                setLoading(false);
            });
    };

    useEffect(() => {
        if (error) {
            showToast({
                title: 'Error',
                description: error,
                variant: 'destructive',
            });
        }
    }, [error]);

    const syncOrders = async () => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/shopify/orders/sync', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Failed to sync orders');
            }

            await fetchOrders();
        } catch (err: any) {
            console.error('Error syncing orders:', err);
            setError('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [currentPage, searchTerm, activeFilter, sortCriteria, sortDirection]);

    // Calculate counts for each filter
    const getFilterCounts = (): Record<OrderFilterType, number> => {
        return {
            all: statusCount.all_count,
            unfulfilled: statusCount.unfulfilled || 0,
            unpaid: statusCount.unpaid || 0,
            open: statusCount.open || 0,
            archived: statusCount.archived || 0,
        };
    };

    const filterCounts = getFilterCounts();

    const filterOptions: FilterOption<OrderFilterType>[] = [
        { key: 'all', label: 'All', count: filterCounts.all },
        { key: 'unfulfilled', label: 'Unfulfilled', count: filterCounts.unfulfilled },
        { key: 'unpaid', label: 'Unpaid', count: filterCounts.unpaid },
        { key: 'open', label: 'Open', count: filterCounts.open },
        { key: 'archived', label: 'Archived', count: filterCounts.archived },
    ];

    const sortCriteriaOptions: SortCriteriaOption<OrderSortCriteria>[] = [
        { key: 'created_at_shopify', label: 'Date' },
        { key: 'order_number', label: 'Order number' },
        { key: 'total_price', label: 'Total' },
    ];

    const totalPages = Math.ceil(pagination.total / pagination.per_page);

    const handleSort = (sortKey: string, direction: 'asc' | 'desc') => {
        setSortCriteria(sortKey as OrderSortCriteria);
        setSortDirection(direction);
    };

    const columns = [
        {
            label: 'Order',
            sortable: true,
            sortKey: 'order_number',
            render: (item: Order) => (
                <div>
                    <div className="font-medium">{item.name || `#${item.order_number}`}</div>
                    <div className="text-sm text-gray-500">{item.confirmation_number}</div>
                </div>
            ),
            width: '6%'
        },
        {
            label: 'Date',
            sortable: true,
            sortKey: 'created_at_shopify',
            render: (item: Order) => {
                const date = item.created_at || item.processed_at;
                return date ? new Date(date).toLocaleDateString() : 'N/A';
            },
            width: '6%'
        },
        {
            label: 'Customer',
            render: (item: Order) => {
                const email = item.email || item.contact_email;
                return (
                    <div>
                        {item.customer ? (
                            <div>
                                <div className="font-medium">{item.customer.first_name} {item.customer.last_name}</div>
                                <div className="text-sm text-gray-500">{email}</div>
                            </div>
                        ) : (
                            <div className="text-sm text-gray-500">{email || 'Guest'}</div>
                        )}
                    </div>
                );
            },
            width: '6%'
        },
        {
            label: 'Channel',
            render: (item: Order) => (
                <Badge variant="outline">
                    {item.source_name?.replace('_', ' ') || 'Unknown'}
                </Badge>
            ),
            width: '6%'
        },
        {
            label: 'Total',
            sortable: true,
            sortKey: 'total_price',
            render: (item: Order) => {
                const total = item.current_total_price || item.total_price || '0';
                const currency = item.presentment_currency || item.currency || 'CAD';
                return `${currency} ${total}`;
            },
            width: '6%'
        },
        {
            label: 'Payment Status',
            render: (item: Order) => (
                <Badge variant={item.financial_status === 'paid' ? 'default' : 'secondary'}>
                    {item.financial_status || 'pending'}
                </Badge>
            ),
            width: '6%'
        },
        {
            label: 'Fulfillment Status',
            render: (item: Order) => (
                <Badge variant={item.fulfillment_status === 'fulfilled' ? 'default' : 'secondary'}>
                    {item.fulfillment_status || 'unfulfilled'}
                </Badge>
            ),
            width: '6%'
        },
        {
            label: 'Items',
            render: (item: Order) => {
                const itemsCount = item.line_items?.length || 0;
                const totalQty = item.line_items?.reduce((sum, lineItem) => sum + lineItem.quantity, 0) || 0;
                return (
                    <div>
                        <div>{itemsCount} items</div>
                        <div className="text-sm text-gray-500">{totalQty} qty</div>
                    </div>
                );
            },
            width: '6%'
        },
        {
            label: 'Delivery Status',
            render: (item: Order) => {
                if (item.fulfillments && item.fulfillments.length > 0) {
                    const fulfillment = item.fulfillments[0];
                    return (
                        <Badge variant="default">
                            {fulfillment.status}
                        </Badge>
                    );
                }
                return <Badge variant="secondary">Not shipped</Badge>;
            },
            width: '6%'
        },
        {
            label: 'Delivery Method',
            render: (item: Order) => {
                if (item.shipping_lines && item.shipping_lines.length > 0) {
                    const shipping = item.shipping_lines[0];
                    return (
                        <div>
                            <div className="text-sm">{shipping.title}</div>
                            <div className="text-xs text-gray-500">{shipping.code}</div>
                        </div>
                    );
                }
                return <span className="text-gray-500">None</span>;
            },
            width: '6%'
        },
        {
            label: 'Tags',
            render: (item: Order) => {
                if (item.tags && item.tags.trim()) {
                    const tags = item.tags.split(',').map(tag => tag.trim()).filter(Boolean);
                    return (
                        <div className="flex flex-wrap gap-1">
                            {tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    );
                }
                return <span className="text-gray-500">None</span>;
            },
            width: '6%'
        },
        {
            label: 'Action',
            render: (order: Order) => <OrderActionButton order={order} />,
            width: 'auto'
        }
    ];

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Orders" />

            <div className="px-6">
                <div className="flex items-center justify-between">
                    <div className="bg-grey-50 flex items-center gap-2 py-4">
                        <IconComponent className="h-6 w-6 dark:fill-white fill-black" />
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>

                    {canView('orders.sync') && (
                        <Button
                            onClick={syncOrders}
                            disabled={loading}
                            className="rounded-md bg-theme-secondary px-3 py-1.5 text-xs text-white shadow hover:bg-theme-secondary-opacity disabled:opacity-50"
                        >
                            {loading ? 'Syncing...' : 'Sync'}
                        </Button>
                    )}
                </div>

                <FilterBar<OrderFilterType, OrderSortCriteria>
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
                    searchPlaceholder="Search orders by number, customer name, or email..."
                    resultsCount={pagination.total}
                    itemName="orders"
                    showSorting={false}
                />

                <div className="overflow-y-scroll rounded-bl-xl rounded-br-xl border border-gray-200 shadow lg:overflow-hidden dark:border-gray-700">
                    <Table
                        columns={columns}
                        data={orders}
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
                        <p className="text-lg">No orders found</p>
                        <p className="mt-2 text-sm">
                            {searchTerm
                                ? 'Try adjusting your search criteria or filter selection.'
                                : activeFilter !== 'all'
                                  ? `No ${activeFilter} orders found.`
                                  : 'Orders will appear here once they are synced from Shopify.'}
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
