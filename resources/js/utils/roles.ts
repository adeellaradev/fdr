import { usePage } from '@inertiajs/react';
import { SharedData } from '@/types';

export function useHasRole(roles: string | string[]) {
    const { auth } = usePage<SharedData>().props;
    const userRoles = auth?.roles || [];
    const targetRoles = Array.isArray(roles) ? roles : [roles];

    return userRoles.some((role) => targetRoles.includes(role));
}
