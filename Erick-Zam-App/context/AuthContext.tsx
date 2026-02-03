import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useRouter, useSegments, useRootNavigationState } from 'expo-router';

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
    const rootNavigationState = useRootNavigationState();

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
        if (!rootNavigationState?.key) return; // Wait for navigation to be ready

        const inAuthGroup = segments[0] === '(tabs)';

        if (!userToken && inAuthGroup) {
            // No token, trying to access protected route -> Redirect to Login
            router.replace('/login');
        } else if (userToken && segments[0] === 'login') {
            // Token present, on login page -> Redirect to Dashboard
            router.replace('/(tabs)');
        } else if (userToken && !segments[0]) {
            // Token present, at root -> Redirect to Dashboard
            router.replace('/(tabs)');
        }
    }, [userToken, isLoading, segments, rootNavigationState]);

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

    // Prevent rendering until we know the auth state AND navigation is ready
    if (isLoading || !rootNavigationState?.key) {
        return null;
    }

    return (
        <AuthContext.Provider value={{ userToken, isLoading, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}
