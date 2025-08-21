import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Table } from '@radix-ui/themes';
import '@radix-ui/themes/styles.css';
import React, { useState, useEffect, JSX } from 'react';
import { getCsrfToken } from '@/utils/csrf';
import { useToast } from '@/components/ui/toaster-provider';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { KeyIcon, SettingsIcon } from 'lucide-react';

interface Permission {
    name: string;
    display: string;
}

interface RoleData {
    id: number;
    name: string;
    permissions: string[];
}

export default function Permissions(): JSX.Element {
    const { props } = usePage<{ role: number }>();
    const roleId = props.role;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Roles Settings',
            href: '/settings/roles',
            icon: KeyIcon,
        },
        {
            title: 'Edit Permissions',
            href: `/settings/roles/${roleId}/edit`,
            icon: KeyIcon,
        }
    ];


    const [role, setRole] = useState<RoleData | null>(null);
    const [permissions, setPermissions] = useState<Record<string, Permission[]>>({});
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast()

    const form = useForm({
        permissions: [] as string[],
    });

    const getPermissions = () => {
        setLoading(true);

        fetch(`/api/permissions?role_id=${roleId}`)
            .then((res) => res.json())
            .then((data: { permissions: Record<string, Permission[]>; role: RoleData }) => {
                setRole(data.role);
                setPermissions(data.permissions);
                form.setData('permissions', data.role.permissions);
                setLoading(false);
            }).catch((err) => {
                console.error('Error fetching permissions:', err);
                setLoading(false);
            });
    };

    useEffect(() => {
        getPermissions();
    }, []);

    const filteredGroups = Object.entries(permissions).reduce((acc, [group, perms]) => {
        const filtered = perms.filter((p) =>
            p.display.toLowerCase().includes(filter.toLowerCase()) ||
            p.name.toLowerCase().includes(filter.toLowerCase())
        );
        if (filtered.length > 0) {
            acc[group] = filtered;
        }
        return acc;
    }, {} as Record<string, Permission[]>);

    const submit: React.FormEventHandler = (e) => {
        e.preventDefault();

        if (!role) return;

        fetch(`/api/roles/${role.id}/permissions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            body: JSON.stringify({ permissions: form.data.permissions }),
        })
            .then((res) => res.json())
            .then((res) => {
                if (res.success) {
                    showToast({
                        title: 'Permissions',
                        description: res?.message || 'Updated',
                        variant: 'default',
                    });
                } else {
                    showToast({
                        title: 'Permissions Failed',
                        description: 'Failed to update permissions.',
                        variant: 'destructive',
                    });
                }
            })
            .catch((err) => {
                showToast({
                    title: 'Update',
                    description: err.message || 'Error updating permissions.',
                    variant: 'destructive',
                });
            });
    };

    if (!role) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <SettingsLayout>
                    <p>Loading role data...</p>
                </SettingsLayout>
            </AppLayout>
        );
    }

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="bg-grey-50 flex items-center gap-2 px-4 pt-3">
                <IconComponent className="h-5 w-5 text-black dark:text-white" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <SettingsLayout>
                <Head title={`Permissions: ${role.name}`} />

                <h1 className="text-xl font-semibold mb-4">
                    Manage Permissions for: <strong className='capitalize'>{role.name}</strong>
                </h1>

                <form onSubmit={submit} className="space-y-6">
                    <input
                        type="text"
                        placeholder="Search permissions..."
                        className="w-full rounded border p-2"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />

                    {!loading && Object.keys(filteredGroups).length > 0 && (
                        <Table.Root variant="surface" className="overflow-hidden rounded-md text-xs">
                            <Table.Header>
                                <Table.Row>
                                    <Table.ColumnHeaderCell className="w-4 !p-3">✓</Table.ColumnHeaderCell>
                                    <Table.ColumnHeaderCell className="!p-3">Permission</Table.ColumnHeaderCell>
                                </Table.Row>
                            </Table.Header>
                            <Table.Body>
                                {Object.entries(filteredGroups).map(([group, groupPerms]) => (
                                    <React.Fragment key={group}>
                                        <Table.Row className="bg-gray-100 dark:bg-gray-800/50 font-semibold text-sm">
                                            <Table.Cell colSpan={2} className="p-3 capitalize">{group}</Table.Cell>
                                        </Table.Row>
                                        {groupPerms.map((perm) => (
                                            <Table.Row key={perm.name}>
                                                <Table.RowHeaderCell className="!p-3 align-middle">
                                                    <input
                                                        type="checkbox"
                                                        checked={form.data.permissions.includes(perm.name)}
                                                        onChange={(e) => {
                                                            const next = e.target.checked
                                                                ? [...form.data.permissions, perm.name]
                                                                : form.data.permissions.filter((p) => p !== perm.name);
                                                            form.setData('permissions', next);
                                                        }}
                                                    />
                                                </Table.RowHeaderCell>
                                                <Table.Cell className="!p-3 align-middle">{perm.display}</Table.Cell>
                                            </Table.Row>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </Table.Body>
                        </Table.Root>
                    )}

                    {loading && <p className="text-gray-500">Loading permissions...</p>}
                    {!loading && Object.keys(filteredGroups).length === 0 && <p>No permissions found.</p>}

                    <button type="submit" className="rounded bg-theme-primary px-4 py-2 text-white">
                        {form.processing ? 'Saving...' : 'Save Permissions'}
                    </button>
                </form>

            </SettingsLayout>
        </AppLayout>
    );
}
