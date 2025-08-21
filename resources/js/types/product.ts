import { PaginationMeta } from '@/types/pagination';

export interface Product {
    id: number;
    title: string;
    description?: string;
    price?: number;
    shop_url?: number;
    name?: string;
    image_url?: string;
    status?: string;
    inventory_quantity?: number;
    created_at?: string;
    updated_at?: string;
}

export interface ProductApiResponse extends PaginationMeta {
    data: Product[];
    status_counts: StatusCount;
}

export interface StatusCount {
    all: number;
    active: number;
    draft: number;
    archived: number;
}
