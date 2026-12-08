'use client';

import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { signOutRequest } from '../services/auth.api';
import { getOwnProfile } from '../services/auth.service';
import type { Role } from '../types/auth.types';

export function useSession() {
    return useQuery({ queryKey: ['session'], queryFn: getOwnProfile });
}

/**
 * Whether the current user may act as one of these roles (admins and managers always may).
 * This only hides controls; the database enforces the same rule.
 */
export function useCan(...roles: Role[]): boolean {
    const { data } = useSession();
    if (!data?.isActive) return false;
    return data.role === 'admin' || data.role === 'manager' || roles.includes(data.role);
}

export function useSignOut() {
    return useCallback(async () => {
        await signOutRequest();
        // A full load drops every cached record of the previous user.
        window.location.assign('/login');
    }, []);
}
