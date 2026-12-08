'use client';

import { useQuery } from '@tanstack/react-query';
import { getBatches } from '../services/production.service';

export const useBatches = () => useQuery({ queryKey: ['batches'], queryFn: getBatches });
