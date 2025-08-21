import React, { JSX } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { Brand } from '@/types/brand';
import { useForm } from '@inertiajs/react';

interface ModalProps {
    isOpen: boolean;
    brand: Brand;
    onClose: () => void;
}

interface FormData {
    client_id: string;
    legal_client_name: string;
}

export default function EditParentBrand({ isOpen, onClose, brand }: ModalProps): JSX.Element | null {
    const { data, setData, put, processing, errors, recentlySuccessful, reset } = useForm<FormData>({
        client_id: brand?.client_id || '',
        legal_client_name: brand?.legal_client_name || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        put(`/brands/${brand.id}`, {
            onSuccess: () => {
                // Optionally close modal on success
                // onClose();
            },
            onError: () => {
                // Handle errors if needed
            }
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="relative w-[90%] max-w-lg rounded-md bg-white p-6 shadow-lg dark:bg-gray-900">
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                    <X className="w-4" />
                </button>
                <h3 className="mb-4 text-lg font-semibold">Edit Brand</h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Client ID */}
                    <div>
                        <Label htmlFor="client_id">
                            Client ID <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="client_id"
                            value={data.client_id}
                            onChange={(e) => setData('client_id', e.target.value)}
                            required
                        />
                        {errors.client_id && <p className="mt-1 text-sm text-red-500">{errors.client_id}</p>}
                    </div>

                    {/* Legal Client Name */}
                    <div>
                        <Label htmlFor="legal_client_name">
                            Legal Client Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="legal_client_name"
                            value={data.legal_client_name}
                            onChange={(e) => setData('legal_client_name', e.target.value)}
                            required
                        />
                        {errors.legal_client_name && <p className="mt-1 text-sm text-red-500">{errors.legal_client_name}</p>}
                    </div>

                    {/* Success Message */}
                    {recentlySuccessful && (
                        <div className="mt-2 text-right text-sm text-theme-primary">
                            Brand updated successfully!
                        </div>
                    )}

                    <div className="mt-4 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-md border border-gray-300 bg-gray-100 px-4 py-2 hover:bg-gray-200"
                            disabled={processing}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="hover:bg-theme-primary-dark rounded-md bg-theme-primary px-4 py-2 text-white disabled:opacity-50"
                            disabled={processing}
                        >
                            {processing ? 'Updating...' : 'Update'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
