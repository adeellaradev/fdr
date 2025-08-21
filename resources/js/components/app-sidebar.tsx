import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    BrickWallIcon,
    Folder,
    Landmark,
    LayoutGrid,
    ShoppingBag,
    UsersIcon
} from 'lucide-react';
import AppLogo from './app-logo';
import { BankIcon, HomeIcon, InventoryIcon, OrderIcon, PersonIcon, ProductIcon } from '@shopify/polaris-icons';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: HomeIcon,
    },
    {
        title: 'Products',
        href: '/products',
        icon: ProductIcon,
    },
    {
        title: 'Inventory',
        href: '/inventory',
        icon: InventoryIcon,
    },
    {
        title: 'Orders',
        href: '/orders',
        icon: OrderIcon,
    },
    {
        title: 'Customers',
        href: '/customers',
        icon: PersonIcon,
    },
    {
        title: 'Finance',
        href: '/finance',
        icon: BankIcon,
    },
    {
        title: '3LINX Network',
        href: '/network/map',
        icon: BankIcon,
    },
];

const footerNavItems: NavItem[] = [];

export function AppSidebar() {

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <Link href="/dashboard" prefetch>
                    <AppLogo />
                </Link>
                {/* <StoreSwitcher /> */}
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
