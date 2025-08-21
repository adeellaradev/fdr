import { usePage } from '@inertiajs/react';
import { useHasRole } from '@/utils/roles';
import type { NavItem } from '@/types';

export const useNavVisibility = () => {
    const { auth } = usePage().props;
    const userPermissions = auth?.permissions || [];
    const whiteListRoutes = ['profile', 'password', 'appearance', 'settings'];
    const isSuperAdmin = useHasRole(['super_admin']);

    const isVisible = (item: NavItem): boolean => {
        const routeName = item.href?.split('/').pop() ?? '';
        return isSuperAdmin || whiteListRoutes.includes(routeName) || userPermissions?.includes(routeName);
    };

    const canView = (routeName: string): boolean => {

        return isSuperAdmin || userPermissions?.includes(routeName);
    };


    return { isVisible, canView };
};
