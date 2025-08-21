import type { Config } from 'ziggy-js';
import { Company } from '@/components/switchers/company-switcher';

export interface Auth {
    user: User;
    roles: string[];
    permissions: string[];
    selected_company: Company;
}

// export interface BreadcrumbItem {
//     title: string;
//     href: string;
//     icon?: LucideIcon;
// }

export interface BreadcrumbItem {
    title: string;
    href: string;
    icon?: IconSource;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

// export interface NavItem {
//     title: string;
//     href: string;
//     icon?: LucideIcon | null;
//     isActive?: boolean;
// }

export interface NavItem {
    title: string;
    href: string;
    icon?: IconSource | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}
