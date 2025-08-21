import { useEffect, useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { getCsrfToken } from '@/utils/csrf';
import { City, Country, State } from '@/types/world';

export interface Location {
    id: number;
    company_id: number;
    name: string;
    city: City;
    state: State;
    country: Country;
    is_active: boolean;
    zip_code: string;
    created_at: string;
    updated_at: string;
}

export default function LocationSwitcher() {
    const [locations, setLocations] = useState<Location[]>([]);
    const [selectedLocationId, setSelectedLocationId] = useState<string>('');

    const getLocations = () => {
        fetch('/api/locations')
            .then((res) => res.json())
            .then((data: Location[]) => {
                setLocations(data);

                const selected = data.find(location => location.is_active);
                if (selected) {
                    setSelectedLocationId(selected.id.toString());
                }
            })
            .catch((err) => {
                console.error('Error fetching locations:', err);
            });
    };

    const handleLocationChange = async (locationId: string) => {
        try {
            await fetch(`/api/locations/${locationId}/select`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Content-Type': 'application/json',
                },
            });

            setSelectedLocationId(locationId);
            // window.location.reload();
        } catch (err) {
            console.error('Error updating selected location:', err);
        }
    };

    useEffect(() => {
        getLocations();
    }, []);

    const selectedLocation = locations.find(l => l.id.toString() === selectedLocationId);

    return (
        <div className="flex items-center gap-2">
            <img
                src="https://flagcdn.com/w80/us.png"
                alt="Flag"
                className="box-content aspect-square max-w-[31px] rounded-full border border-gray-300"
            />
            <div>
                <h4 className="text-xs font-bold text-secondary-foreground">
                    {selectedLocation?.code ?? 'LOC'}
                </h4>
                <Select value={selectedLocationId} onValueChange={handleLocationChange}>
                    <SelectTrigger
                        id="location"
                        className="!h-4 md:!min-w-[150px] border-0 !bg-transparent p-0 text-xs text-secondary-foreground"
                    >
                        <SelectValue placeholder="Select Location" />
                    </SelectTrigger>
                    <SelectContent className="border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                        {locations.map((location) => (
                            <SelectItem key={location.id} value={location.id.toString()}>
                                {location.name}, {location.state.name}, {location.country.code}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
