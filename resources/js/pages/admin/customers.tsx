import { Breadcrumbs } from '@/components/breadcrumbs';
import FilterBar, { FilterOption, SortCriteriaOption, SortDirection } from '@/components/filter-bar';
import Table from '@/components/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toaster-provider';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Customer, CustomerApiResponse } from '@/types/customers';
import { PaginationMeta } from '@/types/pagination';
import { Head } from '@inertiajs/react';
import { SettingsIcon, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavVisibility } from '@/hooks/use-nav-visibility';
import { PersonIcon } from '@shopify/polaris-icons';

type CustomerFilterType = 'all';
type CustomerSortCriteria = 'name' | 'email' | 'orders_count' | 'total_spent' | 'shopify_created_at';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Customers',
        href: '/customers',
        icon: PersonIcon,
    },
];

export default function Customers() {
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [activeFilter, setActiveFilter] = useState<CustomerFilterType>('all');
    const [sortCriteria, setSortCriteria] = useState<CustomerSortCriteria>('name');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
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

    const getCustomers = () => {
        setLoading(true);
        fetch(`/api/customers?page=${currentPage}&search=${searchTerm}&sort_by=${sortCriteria}&sort_direction=${sortDirection}`)
            .then((res) => res.json())
            .then((response: CustomerApiResponse) => {
                const { data, ...paginationMeta } = response;
                setCustomers(data);
                setPagination(paginationMeta as PaginationMeta);
            })
            .catch((err) => {
                console.error('Error fetching customers:', err);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        getCustomers();
    }, [currentPage, searchTerm, sortCriteria, sortDirection]);

    const handleSync = async () => {
        setSyncing(true);
        try {
            const response = await fetch('/shopify/customers');
            const result = await response.json();

            if (response.ok) {
                showToast({
                    title: 'Customers Synced',
                    description: 'Customers synced successfully!',
                    variant: 'default',
                });
                getCustomers();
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
                description: 'An error occurred while syncing customers.',
                variant: 'destructive',
            });
        } finally {
            setSyncing(false);
        }
    };

    // Filter options and sort options
    const filterOptions: FilterOption<CustomerFilterType>[] = [{ key: 'all', label: 'All', count: pagination.total }];

    const sortCriteriaOptions: SortCriteriaOption<CustomerSortCriteria>[] = [
        { key: 'name', label: 'Customer name' },
        { key: 'email', label: 'Email' },
        { key: 'orders_count', label: 'Orders' },
        { key: 'total_spent', label: 'Amount spent' },
        { key: 'shopify_created_at', label: 'Date created' },
    ];

    const handleSort = (sortKey: string, direction: 'asc' | 'desc') => {
        setSortCriteria(sortKey as CustomerSortCriteria);
        setSortDirection(direction);
    };

    const columns = [
        {
            label: 'Customer name',
            key: 'name',
            sortable: true,
            sortKey: 'name',
            render: (item: Customer) => item.first_name + ' ' + item.last_name,
            width: '24%',
        },
        {
            label: 'Email',
            key: 'email',
            sortable: true,
            sortKey: 'email',
            width: '14.33%',
        },
        {
            label: 'Email subscription',
            render: (item: Customer) => (
                <Badge variant={item.raw_data?.email_marketing_consent?.state !== 'not_subscribed' ? 'default' : 'outline'}>
                    {item.raw_data?.email_marketing_consent?.state === 'not_subscribed' ? 'Not Subscribed' : 'Subscribed'}
                </Badge>
            ),
            width: '12.33%',
        },
        {
            label: 'Location',
            // render: (item: Customer) =>   item.addresses?.map(a => a?.country).filter(Boolean).join(", ") || "—",
            render: (item: Customer) => (
                <div>
                    {item.addresses?.length
                        ? item.addresses.map((a, i) => (
                              <span key={i} className="badge">
                                  {[a?.city, a?.province, a?.country].filter(Boolean).join(', ')}
                              </span>
                          ))
                        : '—'}
                </div>
            ),
            width: '12.33%',
        },
        {
            label: 'Shop',
            key: 'shop_url',
            width: '12.33%',
        },
        {
            label: 'Orders',
            sortable: true,
            sortKey: 'orders_count',
            render: (item: Customer) => `${item.orders_count} orders`,
            width: '12.33%',
        },
        {
            label: 'Amount spent',
            sortable: true,
            sortKey: 'total_spent',
            render: (item: Customer) => `$${item.total_spent}`,
            width: '12.33%',
        },
    ];

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customers" />
            <div className="px-6">
                <div className="flex items-center justify-between">
                    <div className="bg-grey-50 flex items-center gap-2 py-4">
                        <IconComponent className="h-6 w-6 fill-black dark:fill-white" />
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                    <div className="flex gap-2">
                        {canView('customers.create') && (
                            <Button size="md" className="bg-theme-primary text-white hover:bg-theme-primary-opacity">
                                <a href={'/customers/create'}>Add Customer</a>
                            </Button>
                        )}

                        {canView('customers.sync') && (
                            <Button
                                size="md"
                                className="bg-theme-secondary text-white hover:bg-theme-secondary-opacity"
                                onClick={handleSync}
                                disabled={syncing}
                            >
                                {syncing ? 'Syncing...' : 'Sync'}
                            </Button>
                        )}
                    </div>
                </div>

                <FilterBar<CustomerFilterType, CustomerSortCriteria>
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
                    searchPlaceholder="Search customers by name or email..."
                    resultsCount={pagination.total}
                    itemName="customers"
                    showFilters={true}
                    showSorting={false}
                />

                <div className="overflow-y-scroll rounded-bl-xl rounded-br-xl border border-gray-200 shadow lg:overflow-hidden dark:border-gray-700">
                    <Table
                        columns={columns}
                        data={customers}
                        loading={loading}
                        sortBy={sortCriteria}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                    />
                </div>

                {pagination.total === 0 && !loading && (
                    <div className="py-8 text-center text-gray-500">
                        <p className="text-lg">No customers found</p>
                        <p className="mt-2 text-sm">
                            {searchTerm ? 'Try adjusting your search criteria.' : 'Customers will appear here once they are synced from Shopify.'}
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
