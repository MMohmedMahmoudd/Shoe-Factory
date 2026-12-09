'use client';

import { useQuery } from '@tanstack/react-query';
import { getAccounts, getCategories, getLedger } from '../services/accounts.service';
import type { LedgerFilters } from '../types/accounts.types';

export const useAccounts = () => useQuery({ queryKey: ['accounts'], queryFn: getAccounts });

export const useCategories = () =>
    useQuery({ queryKey: ['expense-categories'], queryFn: getCategories });

export const useLedger = (filters: LedgerFilters) =>
    useQuery({ queryKey: ['ledger', filters], queryFn: () => getLedger(filters) });
