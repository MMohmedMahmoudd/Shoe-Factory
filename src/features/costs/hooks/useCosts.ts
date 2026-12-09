'use client';

import { useQuery } from '@tanstack/react-query';
import {
    getActiveAccounts,
    getModelCosts,
    getSupplierBalances,
    getSupplierBills,
    getSupplierPayments,
} from '../services/costs.service';

export const useModelCosts = () =>
    useQuery({ queryKey: ['reports', 'model-costs'], queryFn: getModelCosts });

export const useSupplierBalances = () =>
    useQuery({ queryKey: ['reports', 'supplier-balances'], queryFn: getSupplierBalances });

export const useActiveAccounts = () =>
    useQuery({ queryKey: ['accounts', 'active'], queryFn: getActiveAccounts });

export const useSupplierBills = (supplierId: string) =>
    useQuery({
        queryKey: ['supplier-bills', supplierId],
        queryFn: () => getSupplierBills(supplierId),
    });

export const useSupplierPayments = (supplierId: string) =>
    useQuery({
        queryKey: ['ledger', 'supplier', supplierId],
        queryFn: () => getSupplierPayments(supplierId),
    });
