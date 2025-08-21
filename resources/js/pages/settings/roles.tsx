import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem } from '@/types';
import { useThemeColors } from '@/types/use-theme';
import { Head, Link } from '@inertiajs/react';
import { Table } from '@radix-ui/themes';
import '@radix-ui/themes/styles.css';
import { KeyIcon, PencilIcon, Search, SettingsIcon } from 'lucide-react';
import React, { JSX, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/breadcrumbs';
import EditRoleModal from '@/edit-role-modal';
import RadixTableSkeleton from '@/components/ui/radixTableSkeleton';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Roles Settings',
        href: '/settings/roles',
        icon: KeyIcon,
    },
];

interface Role {
    id: number;
    name: string;
}

export default function Roles(): JSX.Element {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [selectedRole, setSelectedRole] = useState<Role|null>(null);
    const [error, setError] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState<string>('');

    useThemeColors();

    const getRoles = () => {
        setLoading(true);
        setError('');
        fetch('/api/roles')
            .then((res) => res.json())
            .then((data: Role[]) => {
                setRoles(data);
                setLoading(false);
            })

            .catch((err) => {
                console.error('Error fetching roles data:', err);
                setError('Failed to fetch roles data');
                setLoading(false);
            });
    };

    useEffect(() => {
        getRoles();
    }, []);

    const handleCloseModal = () => {
        getRoles();
        setSelectedRole(null)
        setIsModalOpen(false)
    };

    const handleSelectRole = (role) => {
        setSelectedRole(role)
        setIsModalOpen(true)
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
                        <Head title="Role Settings" />

                        <form className="py-6">
                            <div className="w-full space-y-6 rounded-md border border-border p-4 shadow-sm dark:bg-black">
                                <div className="col-span-12 md:col-span-6">
                                    <div className="relative">
                                        <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                                        <Input
                                            id="search"
                                            type="text"
                                            placeholder="Search roles..."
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
                                        <Table.Row className="cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-900/30">
                                            <Table.ColumnHeaderCell className="w-12 !p-3">#</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-52 !p-3">Name</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-36 !p-3">Action</Table.ColumnHeaderCell>
                                        </Table.Row>
                                    </Table.Header>

                                    <Table.Body>
                                        {roles
                                            .filter((role) => role.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                            .map((role, index) => (
                                                <Table.Row
                                                    key={role.id}
                                                    className="h-14 cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/30"
                                                >
                                                    <Table.RowHeaderCell className="align-middle">
                                                        <div className="flex h-full items-center p-3">{index + 1}</div>
                                                    </Table.RowHeaderCell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center capitalize !px-3">{role.name}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="mr-3 bg-theme-primary hover:bg-theme-primary-opacity text-white"
                                                                onClick={() => handleSelectRole(role)}>
                                                                Edit
                                                            </Button>
                                                            <Link href={`/settings/roles/${role.id}/permissions`}>
                                                                <Button className="bg-theme-primary hover:bg-theme-primary-opacity text-white" variant="outline" size="sm">
                                                                    <PencilIcon /> Edit Permissions
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    </Table.Cell>
                                                </Table.Row>
                                            ))}

                                        {!loading && roles.length === 0 && (
                                            <Table.Row>
                                                <Table.Cell colSpan={3} className="text-center align-middle">
                                                    <div className="flex h-24 items-center justify-center text-gray-500">No roles found</div>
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
            <EditRoleModal isOpen={isModalOpen} role={selectedRole} onClose={handleCloseModal} />
        </>
    );
}
