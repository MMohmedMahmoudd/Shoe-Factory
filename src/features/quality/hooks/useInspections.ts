'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getInspections, type Period } from '../services/quality.service';

export const useInspections = (period: Period) =>
    useQuery({
        queryKey: ['inspections', period],
        queryFn: () => getInspections(period),
        placeholderData: keepPreviousData,
    });
