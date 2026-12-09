'use client';

import { useQuery } from '@tanstack/react-query';
import {
    getAccountSummary,
    getCashflow,
    getReceivables,
    getSupplierBalances,
} from '../services/reports.service';
import type { DateRange } from '../types/reports.types';

export const useAccountSummary = (range: DateRange) =>
    useQuery({ queryKey: ['reports', 'accounts', range], queryFn: () => getAccountSummary(range) });

export const useCashflow = (range: DateRange) =>
    useQuery({ queryKey: ['reports', 'cashflow', range], queryFn: () => getCashflow(range) });

export const useReceivables = () =>
    useQuery({ queryKey: ['reports', 'receivables'], queryFn: getReceivables });

// Same key as the costs screen, so both share one cached copy.
export const useSupplierBalances = () =>
    useQuery({ queryKey: ['reports', 'supplier-balances'], queryFn: getSupplierBalances });
