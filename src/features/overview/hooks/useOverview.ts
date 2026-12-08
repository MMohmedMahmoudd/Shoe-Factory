'use client';

import { useQuery } from '@tanstack/react-query';
import { getOverview } from '../services/overview.service';

export const useOverview = () => useQuery({ queryKey: ['overview'], queryFn: getOverview });
