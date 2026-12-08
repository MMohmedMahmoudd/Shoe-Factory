'use client';

import { useQuery } from '@tanstack/react-query';
import { getPlan, getTemplates } from '../services/sizeMatrix.service';

export const useTemplates = () =>
    useQuery({ queryKey: ['sizeTemplates'], queryFn: getTemplates });

export const usePlan = (colorwayIds: string[], enabled: boolean) =>
    useQuery({
        queryKey: ['sizePlan', colorwayIds],
        queryFn: () => getPlan(colorwayIds),
        enabled,
    });
