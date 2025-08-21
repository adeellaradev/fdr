import { PaginationMeta } from '@/types/pagination';

export interface Order {
    id: number;
    admin_graphql_api_id?: string;
    name?: string;
    order_number?: number;
    confirmation_number?: string;
    email?: string;
    contact_email?: string;
    financial_status?: string;
    fulfillment_status?: string;
    total_price?: string;
    current_total_price?: string;
    currency?: string;
    presentment_currency?: string;
    created_at?: string;
    updated_at?: string;
    processed_at?: string;
    tags?: string;
    source_name?: string;
    cancelled_at?: string;
    cancel_reason?: string;
    test?: boolean;
    browser_ip?: string;
    customer?: any;
    billing_address?: any;
    shipping_address?: any;
    line_items?: Array<{
        id: number;
        product_id?: number;
        variant_id?: number;
        title: string;
        name: string;
        quantity: number;
        price: string;
        sku?: string;
        vendor?: string;
        fulfillment_status?: string;
        fulfillable_quantity?: number;
        current_quantity?: number;
    }>;
    shipping_lines?: Array<{
        title: string;
        price: string;
        code?: string;
    }>;
    fulfillments?: Array<{
        status: string;
        tracking_number?: string;
        tracking_company?: string;
    }>;
}

export interface OrderApiResponse extends PaginationMeta {
    data: Order[];
    status_counts: StatusCount;
}

export interface StatusCount {
    all_count: number;
    archived: number;
    open: number,
    unpaid: number,
    unfulfilled: number,
}
