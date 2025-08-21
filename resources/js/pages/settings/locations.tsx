import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem } from '@/types';
import { useThemeColors } from '@/types/use-theme';
import { Head, Link } from '@inertiajs/react';
import { Table } from '@radix-ui/themes';
import '@radix-ui/themes/styles.css';
import { Map, Search, SettingsIcon } from 'lucide-react';
import React, { JSX, useEffect, useState } from 'react';
import CreateLocationModal from '@/components/create-location-modal';
import { Country, State } from '@/types/world';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { useNavVisibility } from '@/hooks/use-nav-visibility';
import { Button } from '@/components/ui/button';
import RadixTableSkeleton from '@/components/ui/radixTableSkeleton';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Locations Settings',
        href: '/company/locations',
        icon: Map,
    },
];

export interface Location {
    id: number;
    name: string;
    code: string;
    zip_code: string | null;
    is_active: boolean
    city: string;
    state: State;
    country: Country;
}

export default function Locations(): JSX.Element {
    const [locations, setLocations] = useState<Location[]>([]);
    const [selectedLocation, setSelectedLocation] = useState<Location|null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    useThemeColors();
    const { canView } = useNavVisibility();

    const getLocations = () => {
        setLoading(true);
        setError('');
        fetch('/api/locations')
            .then((res) => res.json())
            .then((data: Location[]) => {
                setLocations(data);
                setLoading(false);
            })

            .catch((err) => {
                console.error('Error fetching locations data:', err);
                setError('Failed to fetch locations data');
                setLoading(false);
            });
    };

    useEffect(() => {
        getLocations();
    }, []);

    const handleCloseModal = () => {
        getLocations();
        setSelectedLocation(null)
        setIsModalOpen(false);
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
                        <Head title="Location Settings" />

                        <form className="py-6">
                            <div className="w-full space-y-6 rounded-md border border-border p-4 shadow-sm dark:bg-black">
                                <div className="col-span-12 flex items-center justify-end space-x-3">
                                    {canView('locations.store') && (
                                        <button
                                            type={'button'}
                                            onClick={() => setIsModalOpen(true)}
                                            className="cursor-pointer rounded-md bg-theme-primary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-primary-opacity disabled:opacity-50"
                                        >
                                            Create Location
                                        </button>
                                    )}
                                </div>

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
                                    <RadixTableSkeleton columns={7} rows={5} />
                                ) : (
                                    <Table.Root variant="surface" className="overflow-hidden !rounded-md">
                                    <Table.Header>
                                        <Table.Row className="cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-900/30">
                                            <Table.ColumnHeaderCell className="w-12 !p-3">#</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-52 !p-3">Name</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-36 !p-3">City</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-52 !p-3">State</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-52 !p-3">Country</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-[250px] !p-3">Zip Code</Table.ColumnHeaderCell>
                                            {canView('locations.edit') && (
                                                <Table.ColumnHeaderCell className="w-[250px] !p-3">Actions</Table.ColumnHeaderCell>
                                            )}
                                            {/*<Table.ColumnHeaderCell className="w-[250px] !p-3">Status</Table.ColumnHeaderCell>*/}
                                        </Table.Row>
                                    </Table.Header>

                                    <Table.Body>
                                        {locations
                                            .filter((location) => location.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                            .map((location, index) => (
                                                <Table.Row
                                                    key={location.id}
                                                    className="h-14 cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/30"
                                                >
                                                    <Table.RowHeaderCell className="align-middle">
                                                        <div className="flex h-full items-center p-3">{index + 1}</div>
                                                    </Table.RowHeaderCell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{location.name}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{location.city}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{location.state.name}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{location.country.name}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{location.zip_code}</div>
                                                    </Table.Cell>
                                                    {canView('locations.edit') && (
                                                        <Table.Cell className="align-middle">
                                                            <div className="flex h-full items-center !px-3">
                                                                <Link href={`/settings/locations/${location.id}/edit`}>
                                                                    <Button
                                                                        className="bg-theme-primary text-white hover:bg-theme-primary-opacity"
                                                                        variant="outline"
                                                                        size="sm"
                                                                    >
                                                                        Edit
                                                                    </Button>
                                                                </Link>
                                                            </div>
                                                        </Table.Cell>
                                                    )}

                                                    {/*<Table.Cell className="align-middle">*/}
                                                    {/*    <div className="flex h-full items-center !px-3">*/}
                                                    {/*        <span*/}
                                                    {/*            className={`me-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${*/}
                                                    {/*                location.is_active*/}
                                                    {/*                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'*/}
                                                    {/*                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'*/}
                                                    {/*            }`}*/}
                                                    {/*        >*/}
                                                    {/*            {location.is_active ? 'Active' : 'Inactive'}*/}
                                                    {/*        </span>*/}
                                                    {/*    </div>*/}
                                                    {/*</Table.Cell>*/}
                                                </Table.Row>
                                            ))}

                                        {!loading && locations.length === 0 && (
                                            <Table.Row>
                                                <Table.Cell colSpan={7} className="text-center align-middle">
                                                    <div className="flex h-24 items-center justify-center text-gray-500">No locations found</div>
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
            <CreateLocationModal isOpen={isModalOpen} onClose={handleCloseModal} />
        </>
    );
}
