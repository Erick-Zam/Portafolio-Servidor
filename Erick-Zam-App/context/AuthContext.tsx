import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useRouter, useSegments } from 'expo-router';

type AuthType = {
    userToken: string | null;
    isLoading: boolean;
    signIn: (token: string) => void;
    signOut: () => void;
};

const AuthContext = createContext<AuthType>({
    userToken: null,
    isLoading: true,
    signIn: () => { },
    signOut: () => { },
});

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [userToken, setUserToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = await SecureStore.getItemAsync('auth_token');
                if (token) {
                    setUserToken(token);
                }
            } catch (e) {
                console.error('Error checking auth token', e);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(tabs)';

        if (!userToken && inAuthGroup) {
            // Si no hay token y trata de entrar a tabs -> Login
            router.replace('/login');
        } else if (userToken && segments[0] === 'login') {
            // Si hay token y está en login -> Dashboard
            router.replace('/(tabs)');
        } else if (userToken && !segments[0]) {
            // Root -> Dashboard
            router.replace('/(tabs)');
        }
    }, [userToken, isLoading, segments]);

    const signIn = async (token: string) => {
        await SecureStore.setItemAsync('auth_token', token);
        setUserToken(token);
        router.replace('/(tabs)');
    };

    const signOut = async () => {
        await SecureStore.deleteItemAsync('auth_token');
        setUserToken(null);
        router.replace('/login');
    };

    return (
        <AuthContext.Provider value={{ userToken, isLoading, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}
