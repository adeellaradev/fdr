import Pagination from '@/components/pagination';
import SearchFilter from '@/components/search-filter';
import Table from '@/components/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import InputError from '@/components/input-error';
import { Store } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Stores',
        href: '/stores',
        icon: Store,
    },
];

export default function Stores() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const shopName = useRef<HTMLInputElement>(null);
    const { data, setData, processing, reset, errors, clearErrors } = useForm<Required<{ shop: string }>>({ shop: '' });

    const itemsPerPage = 10;

    const fetchStores = () => {
        setLoading(true);
        fetch('/api/stores')
            .then((res) => res.json())
            .then((data) => {
                setStores(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching stores:', err);
                setLoading(false);
            });
    };


    const handleInstall: FormEventHandler = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(route('shopify.install') + `?shop=${encodeURIComponent(data.shop)}`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const result = await response.json();

            if (result.redirect_url) {
                window.location.href = result.redirect_url;
            } else {
                console.error('No redirect_url found');
                shopName.current?.focus();
            }

        } catch (error) {
            console.error('Fetch error:', error);
            shopName.current?.focus();
        } finally {
            closeModal();
        }
    };

    useEffect(() => {
        fetchStores();
    }, []);

    // Filtered and paginated data
    const filteredStores = stores.filter((store) => store.shop_url?.toLowerCase().includes(searchTerm.toLowerCase()));
    const totalPages = Math.ceil(filteredStores.length / itemsPerPage);
    const paginatedProducts = filteredStores.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const columns = [
        { label: 'Store', key: 'shop_url' },
        {
            label: 'Status',
            render: (item) => (
                <span className={`rounded-full px-2 py-1 text-xs ${item.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {item.status ? 'Active' : 'Inactive'}
                </span>
            ),
        },
    ];

    const closeModal = () => {
        clearErrors();
        reset();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Stores" />

            <div className="px-6">
                <div className="flex items-center justify-between">
                    <SearchFilter value={searchTerm} onChange={setSearchTerm} />

                    <Dialog>
                        <DialogContent>
                            <DialogTitle>Connect Your Shopify App</DialogTitle>
                            <DialogDescription>
                                Enter your Shopify store URL to securely connect your shop and begin managing your products, orders, and settings directly from our app.
                            </DialogDescription>
                            <form className="space-y-6" onSubmit={handleInstall}>
                                <div className="grid gap-2">
                                    <Label htmlFor="shop" className="sr-only">
                                        Shop Name
                                    </Label>

                                    <Input
                                        id="shop"
                                        type="text"
                                        name="shop"
                                        ref={shopName}
                                        value={data.shop}
                                        onChange={(e) => setData('shop', e.target.value)}
                                        placeholder="Shop Name"
                                    />

                                    <InputError message={errors.shop} />
                                </div>

                                <DialogFooter className="gap-2">
                                    <DialogClose asChild>
                                        <Button variant="secondary" onClick={closeModal}>
                                            Cancel
                                        </Button>
                                    </DialogClose>

                                    <Button variant="default" disabled={processing} asChild>
                                        <button type="submit">{processing ? 'Connecting...' : 'Connect' }</button>
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>

                        <DialogTrigger asChild>
                            <Button
                                variant="destructive"
                                className="rounded bg-blue-600 px-4 py-2 text-white shadow hover:bg-blue-700 disabled:opacity-50">
                                Add Store
                            </Button>
                        </DialogTrigger>
                    </Dialog>
                </div>

                <Table columns={columns} data={paginatedProducts} loading={loading} />

                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
        </AppLayout>
    );
}
