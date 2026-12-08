'use client';

import { useQuery } from '@tanstack/react-query';
import { getLines, getSettings } from '../services/settings.service';

export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: getSettings });
export const useLines = () => useQuery({ queryKey: ['lines'], queryFn: getLines });
