'use client';

import { useQuery } from '@tanstack/react-query';
import { getFinishedStock } from '../services/finished-goods.service';

export const useFinishedStock = () =>
    useQuery({ queryKey: ['finished-stock'], queryFn: getFinishedStock });
