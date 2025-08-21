import { PaginationMeta } from '@/types/pagination';

export interface Customer {
    id: number;
    customer_id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    addresses: Address[];
    accepts_marketing: boolean;
    state: string;
    orders_count: number;
    total_spent: string;
    currency: string;
    tags: string[];
    note?: string;
    verified_email: boolean;
    raw_data:object;
    created_at?: string;
    updated_at?: string;
}

export interface CustomerApiResponse extends PaginationMeta {
    data: Customer[];
}

export interface Address {
    id: number;
    company?: string;
    address1: string;
    address2?: string;
    province?: string;
    city: string;
    country: string;
    zip: string;
    phone?: string;
    country_code: string;
    default: boolean;
}
