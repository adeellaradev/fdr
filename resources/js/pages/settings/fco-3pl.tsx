import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toaster-provider';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem } from '@/types';
import { useThemeColors } from '@/types/use-theme';
import { getCsrfToken } from '@/utils/csrf';
import { Head, usePage } from '@inertiajs/react';
import { Table } from '@radix-ui/themes';
import '@radix-ui/themes/styles.css';
import { Building2, Search, SettingsIcon } from 'lucide-react';
import { JSX, useEffect, useState } from 'react';
import RadixTableSkeleton from '@/components/ui/radixTableSkeleton';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: '3PL Settings',
        href: '/company/fco-3pl',
        icon: Building2,
    },
];

interface FCO {
    id: number;
    name: string;
}

export default function Fco3pl(): JSX.Element {
    const { auth } = usePage().props;
    const selectedCompany = auth.selected_company
    const [data, setData] = useState<FCO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const { showToast } = useToast();

    useThemeColors();

    const getFco3pl = () => {
        setLoading(true);
        setError('');
        fetch('/api/fco-3pl')
            .then((res) => res.json())
            .then((data: FCO[]) => {
                setData(data);
                setLoading(false);
            })

            .catch((err) => {
                console.error('Error fetching fco-3pl data:', err);
                setError('Failed to fetch fco-3pl data');
                setLoading(false);
            });
    };

    useEffect(() => {
        getFco3pl();
    }, []);

    const handleSubscribe = async (companyId: number) => {
        try {
            const response = await fetch(`/api/fco-3pl/${companyId}/subscribe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    Accept: 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Subscription failed');
            } else {
                window.location.reload();
            }
        } catch (error) {
            console.error(error);

            showToast({
                title: 'Subscription failed',
                description: error.message || 'An unexpected error occurred',
                variant: 'destructive',
            });
        }
    };

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <>
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex items-center gap-2 bg-grey-50 px-4 pt-3">
                    <IconComponent className="w-5 h-5 text-black dark:text-white" />
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
                <SettingsLayout>
                    <div className="space-y-6">
                        <Head title="3PL Settings" />

                        <form className="py-6">
                            <div className="w-full space-y-6 rounded-md border border-border p-4 shadow-sm dark:bg-black">
                                <div className="col-span-12 md:col-span-6">
                                    <div className="relative">
                                        <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                                        <Input
                                            id="search"
                                            type="text"
                                            placeholder="Search users..."
                                            className="pl-10"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                {loading ? (
                                    <RadixTableSkeleton columns={3} rows={5} />
                                ) : (
                                    <Table.Root variant="surface" className="overflow-hidden !rounded-md">
                                    <Table.Header>
                                        <Table.Row className="cursor-pointer transition-colors hover:bg-gray-100 dark:hover:bg-gray-900/30 text-xs">
                                            <Table.ColumnHeaderCell className="w-12 !p-3">#</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-52 !p-3">Name</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-36 !p-3">Action</Table.ColumnHeaderCell>
                                        </Table.Row>
                                    </Table.Header>

                                    <Table.Body>
                                        {data
                                            .filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                            .map((item, index) => (
                                                <Table.Row
                                                    key={item.id}
                                                    className="h-14 cursor-pointer transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/30 text-xs"
                                                >
                                                    <Table.RowHeaderCell className="align-middle">
                                                        <div className="flex h-full items-center p-3">{index + 1}</div>
                                                    </Table.RowHeaderCell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{item.name}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">
                                                            {item.id === selectedCompany?.fco_3pl_id ? (
                                                                <Button size="sm" disabled>
                                                                    Subscribed
                                                                </Button>
                                                            ) : (
                                                                <Button
                                                                    className="bg-theme-primary hover:bg-theme-primary-opacity text-white"
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        if (window.confirm('Are you sure you want to subscribe to this 3PL?')) {
                                                                            handleSubscribe(item.id);
                                                                        }
                                                                    }}
                                                                >
                                                                    Subscribe
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </Table.Cell>
                                                </Table.Row>
                                            ))}

                                        {!loading && data.length === 0 && (
                                            <Table.Row>
                                                <Table.Cell colSpan={7} className="text-center align-middle">
                                                    <div className="flex h-24 items-center justify-center text-gray-500">No 3PL found</div>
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
        </>
    );
}
