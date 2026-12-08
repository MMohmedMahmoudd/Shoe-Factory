'use client';

import { useQuery } from '@tanstack/react-query';
import { getModels } from '../services/model.service';

export const useModels = () => useQuery({ queryKey: ['models'], queryFn: getModels });
