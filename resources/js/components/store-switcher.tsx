import { usePage } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getCsrfToken } from '@/utils/csrf';

export default function StoreSwitcher(): JSX.Element {
    const { auth } = usePage().props;
    const stores = auth.stores || [];
    const selectedStoreId = auth.selected_store_id;
    const [showModal, setShowModal] = useState(false);

    const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const storeId = e.target.value;

        await fetch('/store/switch', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': getCsrfToken(),
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ store_id: storeId }),
        });

        window.location.reload();
    };

    useEffect(() => {
        const storeSelected = localStorage.getItem('storeSelected');

        if (selectedStoreId === null && storeSelected === null) {
            setShowModal(true);
        }
    }, [selectedStoreId]);


    const handleCloseModal = () => {
        setShowModal(false);
        localStorage.setItem('storeSelected', 'true');
    }

    return (
        <>
            <div className="p-2">
                <select
                    value={selectedStoreId || ''}
                    onChange={handleChange}
                    className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm dark:bg-gray-800 dark:text-white"
                >
                    <option value="" disabled>Select your store</option>
                    {stores.map((store) => (
                        <option key={store.id} value={store.id}>
                            {store.shop_url}
                        </option>
                    ))}
                </select>
            </div>

            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Connect Your Store</DialogTitle>
                        <DialogDescription>
                            Please select a store to continue using the dashboard.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mt-4">
                        <select
                            defaultValue=""
                            onChange={handleChange}
                            className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm dark:bg-gray-800 dark:text-white"
                        >
                            <option value="" disabled>Select your store</option>
                            {stores.map((store) => (
                                <option key={store.id} value={store.id}>
                                    {store.shop_url}
                                </option>
                            ))}
                        </select>
                    </div>

                    <DialogFooter className="mt-4">
                        <Button onClick={handleCloseModal} variant="secondary">Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
