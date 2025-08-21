export interface Brand {
    id: number;
    name: string;
    client_id: number;
    status: boolean;
    legal_client_name: string;
    brand: string;
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
    phone_number: string;
    email: string;
    fax: string;
    site: string;
    is_selected: boolean;
    is_equal_ship: boolean;
    is_onboarding: boolean;
    is_vip: boolean;
    parent: Brand,
    fco_3pl_id: boolean;
    sort_id: boolean;
    parent_id: boolean;
}
