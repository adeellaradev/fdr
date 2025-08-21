import { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCsrfToken } from '@/utils/csrf';

export interface CompanyMedia {
    id: number;
    model_type: string;
    model_id: number;
    uuid: string;
    collection_name: string;
    name: string;
    file_name: string;
    mime_type: string;
    disk: string;
    conversions_disk: string;
    size: number;
    manipulations: any[];
    custom_properties: any[];
    generated_conversions: any[];
    responsive_images: any[];
    order_column: number;
    created_at: string;
    updated_at: string;
    original_url: string;
    preview_url: string | null;
}

export interface CompanyPivot {
    user_id: number;
    company_id: number;
}

export interface Company {
    id: number;
    name: string;
    role: string | null;
    client_id: string;
    status: string;
    legal_client_name: string;
    parent_company: string;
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
    created_at: string;
    updated_at: string;
    image_url: string;
    slip_logo_url: string | null;
    pivot: CompanyPivot;
    media: CompanyMedia[];
}

export default function CompanySwitcher() {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

    const getCompanies = () => {
        fetch('/api/companies')
            .then((res) => res.json())
            .then((data: Company[]) => {
                setCompanies(data);
                // Set the initially selected company
                const selected = data.find(company => company.is_selected);
                if (selected) {
                    setSelectedCompanyId(selected.id.toString());
                }
            })
            .catch((err) => {
                console.error('Error fetching company data:', err);
            });
    };

    const handleCompanyChange = async (companyId: string) => {
        try {
            await fetch(`/api/companies/${companyId}/select`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Content-Type': 'application/json',
                },
            });

            window.location.reload();
            // setSelectedCompanyId(companyId);
            // // setCompanies(prev => prev.map(company => ({
            // //     ...company,
            // //     is_selected: company.id.toString() === companyId
            // // })));
        } catch (err) {
            console.error('Error updating selected company:', err);
        }
    };

    useEffect(() => {
        getCompanies();
    }, []);

    const selectedCompany = companies.find(c => c.id.toString() === selectedCompanyId);

    return (
        <div>
            <h4 className="text-xs font-bold text-secondary-foreground">
                {selectedCompany?.brand || 'Select Company'}
            </h4>
            <Select value={selectedCompanyId} onValueChange={handleCompanyChange}>
                <SelectTrigger
                    id="company"
                    className="!h-4 border-0 !bg-transparent p-0 text-xs text-secondary-foreground md:!min-w-[170px]">
                    <SelectValue placeholder="Select a company" />
                </SelectTrigger>
                <SelectContent className="border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                    {companies.map((item) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                            {item.brand} - {item.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
