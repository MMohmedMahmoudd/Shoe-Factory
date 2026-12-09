'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { AUDIT_PAGE, fetchAuditPage } from '../services/audit.api';
import { getActors } from '../services/audit.service';
import type { AuditFilters } from '../types/audit.types';

export const useAuditLog = (filters: AuditFilters) =>
    useInfiniteQuery({
        queryKey: ['audit-log', 'rows', filters],
        initialPageParam: null as number | null,
        queryFn: ({ pageParam }) => fetchAuditPage(filters, pageParam),
        getNextPageParam: (last) =>
            last.length < AUDIT_PAGE ? undefined : last[last.length - 1].id,
    });

export const useActors = () =>
    useQuery({ queryKey: ['audit-log', 'actors'], queryFn: getActors });
