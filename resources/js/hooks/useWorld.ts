import { useEffect, useState } from 'react';
import { getCountries, getStates, Country, State } from '@/services/world';

export function useCountries(params?: { all?: boolean }) {
    const [data, setData] = useState<Country[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        const ctrl = new AbortController();
        setLoading(true);
        getCountries({ all: params?.all, signal: ctrl.signal })
            .then(setData)
            .catch(setError)
            .finally(() => setLoading(false));
        return () => ctrl.abort();
    }, [params?.all]);

    return { data, loading, error };
}

export function useStates(countryId?: number, params?: { all?: boolean }) {
    const [data, setData] = useState<State[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!countryId) return;
        const ctrl = new AbortController();
        setLoading(true);
        getStates(countryId, { all: params?.all, signal: ctrl.signal })
            .then(setData)
            .catch(setError)
            .finally(() => setLoading(false));
        return () => ctrl.abort();
    }, [countryId, params?.all]);

    return { data, loading, error };
}

// export function useCities(countryId?: number, stateId?: number, params?: { all?: boolean }) {
//     const [data, setData] = useState<City[]>([]);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState<Error | null>(null);
//
//     useEffect(() => {
//         if (!countryId || !stateId) return;
//         const ctrl = new AbortController();
//         setLoading(true);
//         getCities(countryId, stateId, { all: params?.all, signal: ctrl.signal })
//             .then(setData)
//             .catch(setError)
//             .finally(() => setLoading(false));
//         return () => ctrl.abort();
//     }, [countryId, stateId, params?.all]);
//
//     return { data, loading, error };
// }
