'use client';

import { useQuery } from '@tanstack/react-query';
import { getEmployees, getLogs, getPayrollRuns } from '../services/payroll.service';

export const useEmployees = () => useQuery({ queryKey: ['employees'], queryFn: getEmployees });

export const useProductionLogs = (start: string, end: string) =>
    useQuery({
        queryKey: ['production-logs', start, end],
        queryFn: () => getLogs(start, end),
    });

export const usePayrollRuns = () =>
    useQuery({ queryKey: ['payroll-runs'], queryFn: getPayrollRuns });
