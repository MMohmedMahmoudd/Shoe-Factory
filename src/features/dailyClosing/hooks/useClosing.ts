'use client';

import { useQuery } from '@tanstack/react-query';
import { getClosings, getDaySheet } from '../services/closing.service';

export const useDaySheet = (accountId: string, date: string) =>
    useQuery({
        queryKey: ['closings', 'day', accountId, date],
        queryFn: () => getDaySheet(accountId, date),
        enabled: Boolean(accountId && date),
    });

export const useClosings = () => useQuery({ queryKey: ['closings', 'list'], queryFn: getClosings });
