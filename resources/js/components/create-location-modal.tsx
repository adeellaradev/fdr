import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCountries, useStates } from '@/hooks/useWorld';
import type { SharedData } from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import React, { useEffect } from 'react';

interface CreateLocationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateLocationModal({ isOpen, onClose }: CreateLocationModalProps) {
    const { auth } = usePage<SharedData>().props;
    const { data: countries, loading: loadingCountries } = useCountries();
    const selectedCompany = auth?.selected_company;

    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({
        name: '',
        city: '',
        state_id: '',
        country_id: '',
        zip_code: '',
        is_active: '0',
    });

    const { data: states, loading: loadingStates } = useStates(data?.country_id);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('locations.store', { company: selectedCompany?.id }), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEsc);
        return () => document.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="relative w-[90%] max-w-lg rounded-md bg-white p-6 shadow-lg dark:bg-gray-900">
                <button onClick={onClose} className="absolute top-3 right-3 text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                    <X className="w-4" />
                </button>

                <h3 className="text-lg font-semibold">Create Location</h3>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="name">
                            Name<span className="text-red-500">*</span>
                        </Label>
                        <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                        <InputError message={errors.name} />
                    </div>

                    <div>
                        <Label htmlFor="country_id">
                            Country <span className="text-red-500">*</span>
                        </Label>
                        <Select
                            value={data.country_id?.toString() ?? ''}
                            onValueChange={(value) => setData('country_id', value)}
                            disabled={processing || loadingCountries}
                        >
                            <SelectTrigger id="country_id">
                                <SelectValue placeholder={loadingCountries ? 'Loading…' : 'Select a country'} />
                            </SelectTrigger>
                            <SelectContent>
                                {countries?.map((country) => (
                                    <SelectItem key={country.id} value={country.id.toString()}>
                                        {country.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.country_id} />
                    </div>

                    <div>
                        <Label htmlFor="state_id">
                            State <span className="text-red-500">*</span>
                        </Label>
                        <Select
                            value={data.state_id?.toString() ?? ''}
                            onValueChange={(value) => setData('state_id', value)}
                            disabled={processing || loadingStates}
                        >
                            <SelectTrigger id="state_id">
                                <SelectValue placeholder={loadingStates ? 'Loading…' : 'Select a state'} />
                            </SelectTrigger>
                            <SelectContent>
                                {states?.map((state) => (
                                    <SelectItem key={state.id} value={state.id.toString()}>
                                        {state.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.state_id} />
                    </div>

                    <div>
                        <Label htmlFor="city">
                            City <span className="text-red-500">*</span>
                        </Label>
                        <Input id="city" value={data.city} onChange={(e) => setData('city', e.target.value)} required />
                        <InputError message={errors.city} />
                    </div>

                    <div>
                        <Label htmlFor="zip_code">
                            Zip Code<span className="text-red-500">*</span>
                        </Label>
                        <Input id="zip_code" value={data.zip_code} onChange={(e) => setData('zip_code', e.target.value)} />
                        <InputError message={errors.zip_code} />
                    </div>

                    {/*<div>*/}
                    {/*    <Label htmlFor="is_active">*/}
                    {/*        Status <span className="text-red-500">*</span>*/}
                    {/*    </Label>*/}
                    {/*    <Select value={data.is_active} onValueChange={(value) => setData('is_active', value)} disabled={true}>*/}
                    {/*        <SelectTrigger id="is_active">*/}
                    {/*            <SelectValue placeholder="Select status" />*/}
                    {/*        </SelectTrigger>*/}
                    {/*        <SelectContent>*/}
                    {/*            <SelectItem value="1">Active</SelectItem>*/}
                    {/*            <SelectItem value="0">Inactive</SelectItem>*/}
                    {/*        </SelectContent>*/}
                    {/*    </Select>*/}
                    {/*    <InputError message={errors.is_active} />*/}
                    {/*</div>*/}

                    <div className="mt-6 flex items-center justify-between">
                        <Button
                            type="button"
                            onClick={onClose}
                            className="border border-gray-300 bg-theme-secondary text-white hover:bg-theme-secondary dark:border-gray-600"
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing} className="bg-theme-primary text-white hover:text-black">
                            {processing ? 'Saving...' : 'Save Location'}
                        </Button>
                    </div>

                    {recentlySuccessful && <div className="mt-2 text-right text-sm text-theme-primary">Location saved successfully!</div>}
                </form>
            </div>
        </div>
    );
}
