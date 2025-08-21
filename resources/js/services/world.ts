// src/services/world.ts

export interface Country {
    id: number;
    name: string;
    code: string;
    sort_id: number;
    status: boolean;
}

export interface State {
    id: number;
    name: string;
    sort_id: number;
    status: boolean;
}

export interface City {
    id: number;
    name: string;
    sort_id: number;
    status: boolean;
}

/** Optional: adjust if your API is mounted elsewhere */
const BASE = '/api';

type Query = Record<string, string | number | boolean | undefined>;

function toQuery(params?: Query) {
    if (!params) return '';
    const s = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) s.append(k, String(v));
    });
    const qs = s.toString();
    return qs ? `?${qs}` : '';
}

/** Basic fetch helper with JSON + error surfacing */
async function http<T>(
    url: string,
    init?: RequestInit
): Promise<T> {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...init,
    });
    if (!res.ok) {
        let detail: any;
        try { detail = await res.json(); } catch {}
        const msg = detail?.message || res.statusText || 'Request failed';
        throw new Error(`${res.status} ${msg}`);
    }
    return (await res.json()) as T;
}

/** In-memory cache (optional) */
const cache = new Map<string, any>();

function withCache<T>(key: string, fn: () => Promise<T>, useCache = true) {
    if (useCache && cache.has(key)) return Promise.resolve(cache.get(key));
    return fn().then((data) => {
        if (useCache) cache.set(key, data);
        return data;
    });
}

/** Public API **/

export function getCountries(opts?: {
    all?: boolean;           // include inactive when true
    signal?: AbortSignal;    // to cancel fetch
    useCache?: boolean;      // default true
}): Promise<Country[]> {
    const q = toQuery({ all: opts?.all });
    const url = `${BASE}/countries${q}`;
    const key = `countries${q}`;
    return withCache(key, () => http<Country[]>(url, { signal: opts?.signal }), opts?.useCache ?? true);
}

export function getStates(
    countryId: number,
    opts?: { all?: boolean; signal?: AbortSignal; useCache?: boolean }
): Promise<State[]> {
    const q = toQuery({ all: opts?.all });
    const url = `${BASE}/countries/${countryId}/states${q}`;
    const key = `states:${countryId}${q}`;
    return withCache(key, () => http<State[]>(url, { signal: opts?.signal }), opts?.useCache ?? true);
}

// export function getCities(
//     countryId: number,
//     stateId: number,
//     opts?: { all?: boolean; signal?: AbortSignal; useCache?: boolean }
// ): Promise<City[]> {
//     const q = toQuery({ all: opts?.all });
//     const url = `${BASE}/countries/${countryId}/states/${stateId}/cities${q}`;
//     const key = `cities:${countryId}:${stateId}${q}`;
//     return withCache(key, () => http<City[]>(url, { signal: opts?.signal }), opts?.useCache ?? true);
// }

/** Utilities */
export function clearWorldCache() {
    cache.clear();
}
