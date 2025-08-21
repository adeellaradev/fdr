import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DownloadIcon, UploadIcon, X } from 'lucide-react';
import React, { useState } from 'react';
import { getCsrfToken } from '@/utils/csrf';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onResponse?: (res: ImportResponse) => void;
}

interface ImportError {
    sku: string | null;
    status: string;
    error: string;
    value?: string;
}

export interface ImportResponse {
    total: number;
    success: number;
    failed: number;
    errors: ImportError[];
}

export function ProductImportModal({ isOpen, onClose, onResponse }: ModalProps) {
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<any>(null);
    const [file, setFile] = useState<File | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            setProcessing(true);
            setErrors(null);

            const res = await fetch(route("products.import"), {
                method: "POST",
                body: formData,
                headers: {
                    "X-CSRF-TOKEN": getCsrfToken(),
                },
            });

            if (!res.ok) {
                throw new Error("Failed to import products");
            }

            const data = await res.json();
            onResponse?.(data.import_result);
            onClose();
            setFile(null);
        } catch (err: any) {
            setErrors(err.message);
        } finally {
            setProcessing(false);
        }
    };


    const downloadSampleFile = () => {
        window.location.href = route('products.sample');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="relative w-[90%] max-w-lg rounded-md bg-white p-6 shadow-lg dark:bg-gray-900">
                <button
                    onClick={onClose}
                    type="button"
                    className="absolute top-3 right-3 text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                    <X className="w-4" />
                </button>

                <h3 className="text-lg font-semibold">Import Products</h3>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="file">
                            Csv File<span className="text-red-500">*</span>
                        </Label>
                        <Input id="file" type="file" accept=".csv" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} required />
                        <InputError message={errors} />
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                        <Button
                            type="button"
                            onClick={onClose}
                            className="border border-gray-300 bg-theme-secondary text-white hover:bg-theme-secondary dark:border-gray-600"
                        >
                            Cancel
                        </Button>

                        <div className="flex gap-3">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="flex items-center gap-2 bg-theme-primary text-white hover:text-black"
                            >
                                <UploadIcon className="h-4 w-4" />
                                {processing ? 'Uploading...' : 'Upload'}
                            </Button>
                            <Button
                                type="button"
                                onClick={downloadSampleFile}
                                className="flex items-center gap-2 border border-gray-300 bg-theme-secondary text-white hover:bg-theme-secondary dark:border-gray-600"
                            >
                                <DownloadIcon className="h-4 w-4" />
                                Download Template
                            </Button>
                        </div>
                    </div>
                </form>

                {errors && <div className="text-red-500">{errors}</div>}
            </div>
        </div>
    );
}
