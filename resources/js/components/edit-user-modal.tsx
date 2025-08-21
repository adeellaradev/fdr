import React, { JSX, useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useForm, } from '@inertiajs/react';
import { X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import InputError from '@/components/input-error';

interface CreateUserModalProps {
    isOpen: boolean;
    user: User;
    roles: Role[];
    onClose: () => void;
}

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    registered: string;
    initials: string;
    status: boolean;
    roles: Role[],
}

export default function EditUserModal({ isOpen, onClose, user, roles }: CreateUserModalProps): JSX.Element {
    const selectedRoleId = user?.roles[0].id.toString();
    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({
        role_id: selectedRoleId || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('users.update.role', { user: user.id}), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    useEffect(() => {
        if (isOpen && user && user.roles && user.roles.length > 0) {
            setData('role_id', selectedRoleId);
        }
    }, [isOpen, user]);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEsc);
        return () => document.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!isOpen) return <></>;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="relative w-[90%] max-w-lg rounded-md bg-white p-6 shadow-lg dark:bg-gray-900">
                <button onClick={onClose} className="absolute top-3 right-3 text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                    <X className="w-4" />
                </button>
                <h3 className="text-lg font-semibold">Edit User Role</h3>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="role_id">
                            Role <span className="text-red-500">*</span>
                        </Label>
                        <Select
                            value={data.role_id}
                            onValueChange={(value) => setData('role_id', value || selectedRoleId)}
                            disabled={processing}
                            required
                        >
                            <SelectTrigger id="role_id">
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                {roles.map((role) => (
                                    <SelectItem key={role.id} value={role.id.toString()}>
                                        {role.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.role_id} />
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                        <Button
                            type="button"
                            onClick={onClose}
                            className="border border-gray-300 bg-theme-secondary text-white hover:bg-theme-secondary dark:border-gray-600"
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing || data.role_id === selectedRoleId} className="bg-theme-primary text-white hover:text-black">
                            {processing ? 'Updating...' : 'Update Role'}
                        </Button>
                    </div>

                    {recentlySuccessful && <div className="mt-2 text-right text-sm text-theme-primary">Role updated successfully!</div>}
                </form>
            </div>
        </div>
    );
}
