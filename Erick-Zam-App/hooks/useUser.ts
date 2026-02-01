import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';

export interface User {
    id: number;
    email: string;
    name: string;
    role: string;
    avatar?: string;
    bio?: string;
}

export function useUser() {
    return useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            const { data } = await api.get<User>('/auth/profile');
            return data;
        },
        retry: false, // Si falla es porque no hay auth
    });
}

import { useAuth } from '@/context/AuthContext';

export function useLogin() {
    const { signIn } = useAuth();

    return useMutation({
        mutationFn: async (credentials: { email: string; password: string }) => {
            const { data } = await api.post<{ access_token: string }>('/auth/login', credentials);
            return data;
        },
        onSuccess: (data) => {
            signIn(data.access_token);
        },
    });
}

export function useLogout() {
    const { signOut } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            queryClient.clear();
            signOut();
        }
    });
}
