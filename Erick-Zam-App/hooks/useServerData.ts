import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Container, Pm2Process, Stats } from '../types';

export function useStats() {
    return useQuery({
        queryKey: ['stats'],
        queryFn: async () => {
            const { data } = await api.get<Stats>('/dashboard/stats');
            return data;
        },
        refetchInterval: 5000, // Actualizar cada 5s
    });
}

export function useContainers() {
    return useQuery({
        queryKey: ['containers'],
        queryFn: async () => {
            const { data } = await api.get<Container[]>('/dashboard/containers');
            return data;
        },
        refetchInterval: 10000,
    });
}

export function usePm2() {
    return useQuery({
        queryKey: ['pm2'],
        queryFn: async () => {
            const { data } = await api.get<Pm2Process[]>('/dashboard/pm2');
            return data;
        },
        refetchInterval: 5000,
    });
}
