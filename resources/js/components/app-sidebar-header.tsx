import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import {  Monitor, Moon, Rocket, SettingsIcon, Sun } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import CompanySwitcher from '@/components/switchers/company-switcher';
import { SidebarTrigger } from './ui/sidebar';
import LocationSwitcher from '@/components/switchers/location-switcher';
import { Breadcrumbs } from './breadcrumbs';


export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {

  const { appearance, updateAppearance } = useAppearance();

  const cycleAppearance = () => {
    const next =
      appearance === 'light' ? 'dark' :
      appearance === 'dark' ? 'system' :
      'light';
    updateAppearance(next);
  };

  const icon =
    appearance === 'light' ? <Sun className="w-5 h-5 text-gray-500 dark:text-gray-400" /> :
    appearance === 'dark' ? <Moon className="w-5 h-5 text-gray-500 dark:text-gray-400" /> :
    <Monitor className="w-5 h-5" />;


    const { auth } = usePage().props;
    // Add a type assertion for auth
    type AuthType = {
        stores?: { id: number | string; shop_url: string }[];
        selected_store_id?: number | string;
        [key: string]: any;
    };
    const typedAuth = auth as AuthType;
    const stores = typedAuth.stores || [];
    const selectedStoreId = typedAuth.selected_store_id?.toString(); // convert to string for value matching
    const [showModal, setShowModal] = useState(false);
    const [isDark, setIsDark] = useState(false);

    const handleChange = async (storeId: string) => {
        await fetch('/store/switch', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.head.querySelector("meta[name='csrf-token']")?.content || '',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ store_id: storeId }),
        });

        window.location.reload();
    };

    useEffect(() => {
        const storeSelected = localStorage.getItem('storeSelected');

        if (selectedStoreId === undefined && storeSelected === null) {
            setShowModal(true);
        }
    }, [selectedStoreId]);


    const handleCloseModal = () => {
        setShowModal(false);
        localStorage.setItem('storeSelected', 'true');
    }

    const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
    const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

    return (
        <>
            <header className="bg-background flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border/50 px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
                <div className="flex w-full items-center justify-between">
                <SidebarTrigger className="-ml-1 text-gray-500 dark:text-gray-400" />

                    <div className="flex items-center divide-x divide-gray-600 text-center">
                        <div className="hidden md:flex items-center justify-center gap-3 text-start md:px-3 px-2">
                           <LocationSwitcher/>
                        </div>
                        <div className="hidden md:flex items-center justify-center gap-3 text-start md:px-3 px-2">
                            <CompanySwitcher/>
                        </div>
                        <div className='flex items-center justify-center md:px-3 px-2'>
                            <button className='w-8 h-8 rounded-full bg-[#00A67E]/20 flex items-center justify-center hover:bg-[#00A67E]/30 transition-colors'>
                                <Rocket className='w-5 h-5 text-theme-primary' />
                            </button>
                        </div>
                        <div className='flex items-center justify-center md:px-3 pl-2'>
                             <button
                                onClick={cycleAppearance}
                                className="w-8 h-8 flex items-center justify-center hover:bg-gray-300/30 transition-colors"
                            >
                                {icon}
                            </button>
                        </div>
                    </div>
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
                            <Select defaultValue={selectedStoreId} onValueChange={handleChange}>
                                <SelectTrigger id="storeId" className="!h-4 !min-w-[240px] border-0 !bg-transparent p-0 px-3 text-sm text-white">
                                    <SelectValue placeholder="Select a store" />
                                </SelectTrigger>
                                <SelectContent className="border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                                    {stores.map((store) => (
                                        <SelectItem key={store.id} value={store.id.toString()}>
                                            {store.shop_url}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <DialogFooter className="mt-4">
                            <Button onClick={handleCloseModal} variant="secondary">Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </header>
            {/* <div className="flex items-center gap-2 bg-grey-50 p-4">
                <IconComponent className="w-5 h-5 text-black dark:text-white" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div> */}
        </>
    );
}
