"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, User, FolderKanban, LogOut, Mail, ChevronLeft, Cpu, Server } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const links = [
        { name: 'Dashboard', href: '/panel', icon: LayoutDashboard },
        { name: 'Mensajes', href: '/panel/messages', icon: Mail },
        { name: 'Proyectos', href: '/panel/projects', icon: FolderKanban },
        { name: 'Tecnologías', href: '/panel/technologies', icon: Cpu },
        { name: 'Servidor', href: '/panel/server', icon: Server },
        { name: 'Perfil', href: '/panel/profile', icon: User },
    ];

    return (
        <aside
            className={cn(
                "hidden md:flex flex-col border-r bg-background transition-all duration-300 relative h-screen sticky top-0 bg-card z-40 shadow-sm",
                isCollapsed ? "w-20" : "w-64"
            )}
        >
            <div className="flex h-[60px] items-center px-4 border-b relative shrink-0">
                <div className={cn("flex flex-col font-bold overflow-hidden whitespace-nowrap transition-all", isCollapsed ? "opacity-0 w-0" : "opacity-100 w-auto")}>
                    <span className="text-lg">Erick Villon</span>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="text-primary font-mono font-bold">&gt;_</span>
                        <span className="font-bold tracking-widest text-[10px] uppercase">DEVOPS</span>
                    </div>
                </div>

                {isCollapsed && (
                    <div className="absolute left-0 right-0 text-center font-bold text-lg text-primary">EV</div>
                )}

                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-background border rounded-full flex items-center justify-center shadow-md hover:bg-muted text-foreground z-50 transition-colors"
                >
                    <ChevronLeft className={cn("h-3 w-3 transition-transform duration-300", isCollapsed && "rotate-180")} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 custom-scrollbar">
                <nav className="grid items-start px-3 text-sm font-medium gap-2">
                    {links.map((link) => {
                        const Icon = link.icon;
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all relative group overflow-hidden",
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                    isCollapsed && "justify-center px-2"
                                )}
                                title={isCollapsed ? link.name : ""}
                            >
                                <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-primary-foreground" : "")} />

                                <span className={cn(
                                    "whitespace-nowrap transition-all duration-300 origin-left",
                                    isCollapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100"
                                )}>
                                    {link.name}
                                </span>

                                {/* Floating Tooltip for Collapsed State */}
                                {isCollapsed && (
                                    <div className="absolute left-full ml-2 bg-popover text-popover-foreground px-2 py-1 rounded-md text-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-[100] pointer-events-none border">
                                        {link.name}
                                    </div>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="border-t p-4 shrink-0 mt-auto">
                <Link
                    href="/"
                    className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-red-500 hover:bg-red-500/10 group",
                        isCollapsed && "justify-center"
                    )}
                    title="Salir"
                >
                    <LogOut className="h-5 w-5 group-hover:text-red-500" />
                    {!isCollapsed && <span>Salir</span>}
                </Link>
            </div>
        </aside>
    );
}
