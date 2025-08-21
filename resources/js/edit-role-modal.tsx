import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import React, { JSX, useEffect } from 'react';

interface ModalProps {
    isOpen: boolean;
    role: Role;
    onClose: () => void;
}

interface Role {
    id: number;
    name: string;
}

export default function EditRoleModal({ isOpen, onClose, role }: ModalProps): JSX.Element {
    const { data, setData, put, processing, errors, reset, recentlySuccessful } = useForm({
        name: role?.name ?? '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('roles.update', { role: role?.id }), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    useEffect(() => {
        if (isOpen && role) {
            setData('name', role?.name);
        }
    }, [isOpen, role]);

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
                <h3 className="text-lg font-semibold">Edit Role</h3>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="name">
                            Name<span className="text-red-500">*</span>
                        </Label>
                        <Input id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                        {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                        <Button
                            type="button"
                            onClick={onClose}
                            className="border border-gray-300 bg-theme-secondary text-white hover:bg-theme-secondary dark:border-gray-600"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing || data.name === role?.name}
                            className="bg-theme-primary text-white hover:text-black"
                        >
                            {processing ? 'Updating...' : 'Update'}
                        </Button>
                    </div>

                    {recentlySuccessful && <div className="mt-2 text-right text-sm text-theme-primary">Role updated successfully!</div>}
                </form>
            </div>
        </div>
    );
}
