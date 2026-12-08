'use client';

import { useQuery } from '@tanstack/react-query';
import { getCustomers, getOrders, getPayments } from '../services/order.service';

export const useOrders = () => useQuery({ queryKey: ['orders'], queryFn: getOrders });
export const useCustomers = () => useQuery({ queryKey: ['customers'], queryFn: getCustomers });

/** Only sales, managers and admins can read payments; others must not see "nothing paid". */
export const usePayments = (enabled: boolean) =>
    useQuery({ queryKey: ['payments'], queryFn: getPayments, enabled });
