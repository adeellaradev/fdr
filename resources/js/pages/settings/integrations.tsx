import ConnectorSettingsModal from '@/components/ConnectorSettingsModal';
import HeadingSmall from '@/components/heading-small';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { BreadcrumbItem } from '@/types';
import { Input } from '@headlessui/react';
import { Head, useForm } from '@inertiajs/react';
import { Plug, Search, Settings, SettingsIcon } from 'lucide-react';
import { FormEventHandler, JSX, useEffect, useRef, useState } from 'react';
import { getCsrfToken } from '@/utils/csrf';
import { useToast } from '@/components/ui/toaster-provider';
import { Breadcrumbs } from '@/components/breadcrumbs';

type Connector = {
    name: string;
    icon: string;
};

type StoreType = {
    id: number;
    company_id: number;
    shop_url: string;
    access_token: string;
    scopes: string;
    is_active: boolean;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Integration Settings',
        href: '/company/users',
        icon: Plug,
    },
];

const allConnectors: Connector[] = [
    { name: 'Shopify', icon: '/icons/shopify.svg' },
    { name: 'Amazon Seller Central US', icon: '/icons/amazon.svg' },
    { name: '3LINX Fulfillment - Allentown, PA', icon: '/icons/3linx.png' },
    { name: 'FedEx', icon: '/icons/fedex.svg' },
    { name: 'United Parcel Service (UPS)', icon: '/icons/ups.svg' },
    { name: 'US Postal Service (USPS)', icon: '/icons/usps.png' },
];

export default function IntegrationSettings(): JSX.Element {
    const [stores, setSetStores] = useState<StoreType[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeConnectors, setActiveConnectors] = useState<Connector[]>([]);
    const [search, setSearch] = useState('');
    const [openModalIndex, setOpenModalIndex] = useState<number | null>(null);

    const availableConnectors = allConnectors.filter((c) => c.name === 'Shopify' || !activeConnectors.some((a) => a.name === c.name));

    const filteredAvailable = availableConnectors.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

    const {showToast } = useToast();

    const handleEnable = (connector: Connector) => {
        setActiveConnectors((prev) => [...prev, connector]);
    };

    const handleDisable = async (storeId: number, isIndex = true) => {
        if (!confirm('Are you sure you want to delete this Shop?')) {
            return;
        }

        setLoading(true);
        if (isIndex) {
            setActiveConnectors((prev) => prev.filter((_, i) => i !== storeId));
        } else {
            try {
                const response = await fetch(`/shopify/${storeId}/delete`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                        Accept: 'application/json',
                    },
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    setLoading(false)
                    throw new Error(errorData.message || 'Disable failed');
                }

                const data = await response.json();

                showToast({
                    title: 'Disabled',
                    description: data.message,
                    variant: 'default',
                });
                window.location.reload();
            } catch (error) {
                console.error(error);
                setLoading(false)
                showToast({
                    title: 'Disable failed',
                    description: error.message || 'An unexpected error occurred',
                    variant: 'destructive',
                });
            }
        }
    };

    const getActiveCompanyStores = () => {
        fetch('/api/company/stores')
            .then((res) => res.json())
            .then((data: StoreType[]) => {
                setSetStores(data);
            })
            .catch((err) => {
                console.error('Error fetching locations:', err);
            });
    };

    useEffect(() => {
        getActiveCompanyStores();
    }, []);

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>

            <div className="flex items-center gap-2 bg-grey-50 px-4 pt-3">
                <IconComponent className="w-5 h-5 text-black dark:text-white" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <SettingsLayout>
                <Head title="Integration Settings" />
                <div className="grid grid-cols-1 gap-7 xl:grid-cols-12">
                    {/* Active Connectors */}
                    <div className="w-full rounded-md border border-border p-4 shadow-sm lg:col-span-6 dark:bg-black">
                        <div className='2xl:h-9 h-12 flex items-center 2xl:mb-3 mb-4'>
                            <HeadingSmall title={`Active Connectors (${activeConnectors.length + stores.length} Active)`} />
                        </div>
                        {activeConnectors.length === 0 && stores.length === 0 ? (
                            <p className="mt-5 text-center text-sm text-gray-400">
                                No active connectors. Enable some from the Available Connectors section.
                            </p>
                        ) : (
                            <div className="divide-y divide-gray-700">
                                {activeConnectors.map((connector, idx) => (
                                    <div key={idx} className="flex items-center justify-between py-2">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-[10px] border border-gray-200 bg-white">
                                                <img
                                                    src={connector.icon}
                                                    alt={connector.name}
                                                    className="h-8 w-8 rounded-lg bg-white object-contain"
                                                />
                                            </div>
                                            <span className="text-sm">{connector.name}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-gray-600 bg-theme-secondary hover:bg-theme-secondary-opacity px-4 py-1.5 text-white"
                                                onClick={() => setOpenModalIndex(idx)}
                                            >
                                                <Settings className="w-4" />
                                                Settings
                                            </button>
                                            <button
                                                className="h-8 w-[100px] cursor-pointer rounded-md bg-red-600 px-4 py-1.5 text-sm text-white"
                                                disabled={loading}
                                                onClick={() => handleDisable(idx)}>
                                                {loading ? 'Disabling...' : 'Disable'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {stores.map((store, idx) => (
                                    <div key={idx} className="flex items-center justify-between py-2">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-[10px] border border-gray-200 bg-white">
                                                <img
                                                    src={'/icons/shopify.svg'}
                                                    alt={'Shopify'}
                                                    className="h-8 w-8 rounded-lg bg-white object-contain"
                                                />
                                            </div>
                                            <span className="text-sm">{store.shop_url}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="h-8 w-[100px] cursor-pointer rounded-md bg-red-600 px-4 py-1.5 text-sm text-white"
                                                    disabled={loading}
                                                    onClick={() => handleDisable(store.id, false)}>
                                                {loading ? 'Disabling...' : 'Disable'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Available Connectors */}
                    <div className="w-full rounded-md border border-border p-4 shadow-sm lg:col-span-6 dark:bg-black">
                        <div className="mb-3 flex items-center justify-between">
                            <HeadingSmall title="Available Connectors" />
                            <div className="bg-grey-100 relative w-full max-w-xs rounded-md border border-gray-300 py-1 dark:border-gray-700 dark:bg-gray-800">
                                <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                                <Input
                                    id="search"
                                    type="text"
                                    placeholder="Search users..."
                                    className="border-none bg-transparent pl-10 text-sm focus:outline-none"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        {filteredAvailable.length === 0 ? (
                            <p className="text-sm text-gray-400">No connectors found.</p>
                        ) : (
                            <div className="divide-y divide-gray-700">
                                {filteredAvailable.map((connector, idx) => (
                                    <div key={idx} className="flex items-center justify-between py-2">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-[10px] border border-gray-200 bg-white">
                                                <img
                                                    src={connector.icon}
                                                    alt={connector.name}
                                                    className="h-8 w-8 rounded-lg bg-white object-contain"
                                                />
                                            </div>
                                            <span className="text-sm">{connector.name}</span>
                                        </div>
                                        <button
                                            className="h-8 w-[80px] cursor-pointer rounded-md bg-theme-primary hover-bg-theme-primary px-5 py-1.5 text-sm text-white"
                                            onClick={() => handleEnable(connector)}
                                        >
                                            {connector.name === 'Shopify' ? 'Add' : 'Enable'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>


                {/* Settings Modal */}
                {openModalIndex !== null && activeConnectors[openModalIndex] && (
                    <ConnectorSettingsModal connector={activeConnectors[openModalIndex]} onClose={() => setOpenModalIndex(null)} />
                )}
            </SettingsLayout>
        </AppLayout>
    );
}
