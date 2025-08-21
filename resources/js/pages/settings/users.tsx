import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import SettingsLayout from '@/layouts/settings/layout';
import { Input } from '@/components/ui/input';
import { Table } from '@radix-ui/themes';
import { PencilIcon, Search, SettingsIcon, Users } from 'lucide-react';
import React, {  JSX, useEffect, useState } from 'react';
import '@radix-ui/themes/styles.css';
import CreateUserModal from '@/components/create-user-modal';
import EditUserModal from '@/components/edit-user-modal';
import { useThemeColors } from '@/types/use-theme';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import { useNavVisibility } from '@/hooks/use-nav-visibility';
import RadixTableSkeleton from '@/components/ui/radixTableSkeleton';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Users Settings',
        href: '/company/users',
        icon: Users,
    },
];

interface User {
    id: number;
    name: string;
    email: string;
    registered: string;
    initials: string;
    status: boolean;
    roles: Role[]
}

interface Role {
    id: number;
    name: string;
}

export default function UsersPage(): JSX.Element {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editUser, setEditUser] = useState<User>(null);

    useThemeColors();

    const { canView } = useNavVisibility();

    const getUsers = () => {
        setError('');
        fetch('/api/companies/users')
            .then(res => res.json())
            .then((data: User[]) => {
                setUsers(data);
            })

            .catch((err) => {
                console.error('Error fetching users data:', err);
                setError('Failed to fetch users data');
            });
    };

    const getRoles = () => {
        fetch('/api/roles')
            .then((res) => res.json())
            .then((data: Role[]) => {
                setRoles(data);
            })
            .catch((err) => {
                console.error('Error fetching roles data:', err);
            });
    };

    useEffect(() => {
        setLoading(true);
        Promise.all([getUsers(), getRoles()])
            .finally(() => setLoading(false));
    }, []);

    const handleCloseModal = () => {
        getUsers();
        setIsModalOpen(false)
    };

    const handleCloseEditModal = () => {
        getUsers();
        setIsEditModalOpen(false)
    };

    const editUserRole = (user) => {
        setEditUser(user)
        setIsEditModalOpen(true)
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
                                    <button className="cursor-pointer rounded-md bg-theme-secondary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-secondary-opacity disabled:opacity-50">
                                        Export
                                    </button>
                                    {canView('companies.users.invite') && (
                                        <button
                                            type={'button'}
                                            onClick={() => setIsModalOpen(true)}
                                            className="cursor-pointer rounded-md bg-theme-primary px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-theme-primary-opacity disabled:opacity-50"
                                        >
                                            Invite User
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
                                            <Table.ColumnHeaderCell className="w-52 !p-3">User</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-36 !p-3">Status</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-52 !p-3">Full name</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-[250px] !p-3">Email</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-[250px] !p-3">Role</Table.ColumnHeaderCell>
                                            <Table.ColumnHeaderCell className="w-[250px] !p-3">Action</Table.ColumnHeaderCell>
                                        </Table.Row>
                                    </Table.Header>

                                    <Table.Body>
                                        {users
                                            .filter(
                                                (user) =>
                                                    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                    user.email.toLowerCase().includes(searchTerm.toLowerCase()),
                                            )
                                            .map((user, index) => (
                                                <Table.Row
                                                    key={user.id}
                                                    className="h-14 cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/30"
                                                >
                                                    <Table.RowHeaderCell className="align-middle">
                                                        <div className="flex h-full items-center p-3">{index + 1}</div>
                                                    </Table.RowHeaderCell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center gap-2 !px-3">
                                                            <div className="relative inline-block">
                                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700 dark:bg-gray-800 dark:text-white">
                                                                    {user.initials}
                                                                </div>
                                                                <span className="absolute right-0 bottom-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-white dark:ring-gray-800" />
                                                            </div>
                                                            <div className="flex flex-col justify-center">
                                                                <h3 className="text-xs font-semibold">{user.name}</h3>
                                                                <p className="text-xs text-muted-foreground">Registered: {user.registered}</p>
                                                            </div>
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">
                                                            <span
                                                                className={`me-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                    user.status
                                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                                                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                                                }`}
                                                            >
                                                                {user.status ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{user.name}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">{user.email}</div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center px-3">
                                                            {user?.roles.map((role) => role.name).join(', ')}
                                                        </div>
                                                    </Table.Cell>

                                                    <Table.Cell className="align-middle">
                                                        <div className="flex h-full items-center !px-3">
                                                            <Button
                                                                className="bg-theme-primary hover:bg-theme-primary-opacity text-white"
                                                                type='button' variant="outline" size="sm" onClick={() => editUserRole(user)}>
                                                                <PencilIcon /> Edit Role
                                                            </Button>
                                                        </div>
                                                    </Table.Cell>
                                                </Table.Row>
                                            ))}

                                        {!loading && users.length === 0 && (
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
            <EditUserModal isOpen={isEditModalOpen} onClose={handleCloseEditModal} user={editUser} roles={roles} />
            <CreateUserModal isOpen={isModalOpen} onClose={handleCloseModal} roles={roles} />
        </>
    );
}
