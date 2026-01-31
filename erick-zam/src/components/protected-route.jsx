"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import axios from "axios";
import { Loader2 } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function ProtectedRoute({ children }) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const verifyToken = async () => {
            const token = Cookies.get("token");

            if (!token) {
                router.replace("/login");
                return;
            }

            try {
                // Verify token validity by calling profile endpoint
                await axios.get(`${API_URL}/auth/profile`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setIsLoading(false);
            } catch (error) {
                console.error("Token expired or invalid:", error);
                // If 401 or any auth error, clear cookie and redirect
                Cookies.remove("token");
                localStorage.removeItem("user"); // Clear any other auth data if exists
                router.replace("/login");
            }
        };

        verifyToken();
    }, [router]);

    if (isLoading) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-zinc-400 text-sm animate-pulse">Verificando sesión...</p>
            </div>
        );
    }

    return <>{children}</>;
}
