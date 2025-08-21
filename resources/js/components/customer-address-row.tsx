import { useCountries, useStates } from '@/hooks/useWorld';
import React, { useEffect, useState } from 'react';
import { Country, State } from '@/types/world';
import { Input } from '@headlessui/react';

export type Address = {
    company?: string;
    address1: string;
    address2?: string;
    city: string;
    province?: State;
    country: Country;
    zip: string;
    phone?: string;
    default: boolean;
    country_code?: string; // keep to sync ISO2
};

type Props = {
    index: number;
    addr: Address;
    updateAddress: (index: number, key: keyof Address, value: any) => void;
    fieldError: (key: string) => React.ReactNode;
    disabled?: boolean;
};

const CustomerAddressRow: React.FC<Props> = ({ index, addr, updateAddress, fieldError, disabled = false }) => {
    const { data: countries, loading: loadingCountries } = useCountries();
    const [countryId, setCountryId] = useState<number | undefined>();

    const { data: states, loading: loadingStates } = useStates(countryId);
    const [stateId, setStateId] = useState<number | undefined>();

    // Initialize selected country from addr.country_code or addr.country
    useEffect(() => {
        if (!countries?.length) return;
        const byCode = countries.find((c) => (c.code || '').toUpperCase() === (addr.country_code || '').toUpperCase());
        const byName = countries.find((c) => c.name.toLowerCase() === (addr.country || '').toLowerCase());
        const selected = byCode || byName;
        setCountryId(selected?.id);
    }, [countries, addr.country, addr.country_code]);

    // Initialize selected state from addr.province
    useEffect(() => {
        if (!states?.length) return;
        const selected = states.find((s) => s.name.toLowerCase() === (addr.province || '').toLowerCase());
        setStateId(selected?.id);
    }, [states, addr.province]);

    const onChangeCountry = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = Number(e.target.value) || undefined;
        setCountryId(id);
        const selected = countries?.find((c) => c.id === id);
        updateAddress(index, 'country', selected?.name || '');
        updateAddress(index, 'country_code', (selected?.code || '').toUpperCase());
        // reset dependent fields
        setStateId(undefined);
        updateAddress(index, 'province', '');
    };

    const onChangeState = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = Number(e.target.value) || undefined;
        setStateId(id);
        const selected = states?.find((s) => s.id === id);
        updateAddress(index, 'province', selected?.name || '');
    };

    return (
        <>
            {/* City */}
            <div>
                <label htmlFor="city" className="block text-sm font-medium">City</label>
                <Input
                    id="city"
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={addr.city || ""}
                    onChange={(e) => updateAddress(index, "city", e.target.value)}
                    required
                />
                {fieldError(`addresses.${index}.city`)}
            </div>

            {/* Province/State */}
            <div>
                <label className="block text-sm font-medium">Province/State</label>
                <select
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={stateId ?? ''}
                    onChange={onChangeState}
                    disabled={!countryId || loadingStates || disabled}
                >
                    <option value="">{loadingStates ? 'Loading…' : 'Select province/state'}</option>
                    {states?.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Country */}
            <div>
                <label className="block text-sm font-medium">Country</label>
                <select
                    className="mt-1 w-full rounded-md border px-3 py-2"
                    value={countryId ?? ''}
                    onChange={onChangeCountry}
                    disabled={loadingCountries || disabled}
                >
                    <option value="">{loadingCountries ? 'Loading…' : 'Select country'}</option>
                    {countries?.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>
                {fieldError(`addresses.${index}.country`)}
            </div>
        </>
    );
};

export default CustomerAddressRow;
