"use client";
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, User, FolderKanban, LogOut, Mail, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';
import ProtectedRoute from '@/components/protected-route';
import { Sidebar } from '@/components/panel/Sidebar';

export default function PanelLayout({ children }) {
    return (
        <ProtectedRoute>
            <div className="flex min-h-screen bg-muted/40 font-sans">
                <Sidebar />

                {/* Main Content */}
                <div className="flex flex-1 flex-col overflow-hidden h-screen">
                    <header className="flex h-14 items-center gap-4 border-b bg-background px-6 lg:h-[60px] shrink-0 sticky top-0 z-30">
                        <div className="flex-1">
                            <h1 className="font-semibold text-lg">Bienvenido, Erick</h1>
                        </div>
                        <ThemeToggle />
                    </header>
                    <main className="flex-1 overflow-auto p-4 md:p-8 relative">
                        {children}
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}
