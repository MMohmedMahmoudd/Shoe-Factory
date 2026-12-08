'use client';

import { useQuery } from '@tanstack/react-query';
import { getMaterials, getMovements, getSuppliers } from '../services/material.service';

export const useMaterials = () => useQuery({ queryKey: ['materials'], queryFn: getMaterials });
export const useSuppliers = () => useQuery({ queryKey: ['suppliers'], queryFn: getSuppliers });

export const useMovements = (materialId: string) =>
    useQuery({
        queryKey: ['movements', materialId],
        queryFn: () => getMovements(materialId),
        enabled: Boolean(materialId),
    });
