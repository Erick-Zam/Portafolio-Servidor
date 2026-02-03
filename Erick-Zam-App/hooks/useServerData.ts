import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Container, Pm2Process, Stats } from '../types';

export function useStats() {
    return useQuery({
        queryKey: ['stats'],
        queryFn: async () => {
            const { data } = await api.get<Stats>('/dashboard/stats');
            return data;
        },
        refetchInterval: 5000,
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

export function useDockerControl() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, action }: { id: string; action: 'start' | 'stop' | 'restart' }) => {
            await api.post(`/dashboard/containers/${id}/${action}`, {
                source: 'mobile_app',
                reason: 'User Action via Mobile App'
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['containers'] });
        },
    });
}

export function usePm2Control() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, action }: { id: string | number; action: 'start' | 'stop' | 'restart' }) => {
            await api.post(`/dashboard/pm2/${id}/${action}`, {
                source: 'mobile_app',
                reason: 'User Action via Mobile App'
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pm2'] });
        },
    });
}

export function useServerLogs(type: 'docker' | 'pm2', id: string) {
    return useQuery({
        queryKey: ['logs', type, id],
        queryFn: async () => {
            const { data } = await api.get<{ logs: string }>(`/dashboard/${type}/${id}/logs`);
            return data.logs;
        },
        refetchInterval: 3000, // Live logs
    });
}
