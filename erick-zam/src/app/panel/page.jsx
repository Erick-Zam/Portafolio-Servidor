"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Eye, Briefcase, User } from 'lucide-react';

export default function PanelPage() {
    const [stats, setStats] = useState({ visits: 0, projects: 0, messages: 0 });
    const [serverStatus, setServerStatus] = useState({
        cpu: 12,
        memory: 45,
        uptime: "14d 2h 15m",
        status: "operational"
    });

    useEffect(() => {
        const fetchData = async () => {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            try {
                const [profileRes, projectsRes, statsRes, logsRes] = await Promise.all([
                    axios.get(`${API_URL}/profile`).catch(() => ({ data: {} })),
                    axios.get(`${API_URL}/projects`).catch(() => ({ data: [] })),
                    axios.get(`${API_URL}/dashboard/stats`).catch(() => ({ data: {} })),
                    axios.get(`${API_URL}/dashboard/logs`).catch(() => ({ data: [] }))
                ]);

                setStats({
                    visits: profileRes.data.visits || 0,
                    projects: projectsRes.data.length || 0,
                });

                if (statsRes.data.cpu) {
                    setServerStatus(statsRes.data);
                }

                // TODO: Store logs in state if needed, currently using static mock below but updated structure is ready
            } catch (e) {
                console.error(e);
            }
        };
        fetchData();
        const interval = setInterval(fetchData, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    // Mock data for the chart
    const trafficData = [240, 150, 480, 210, 390, 520, 600];
    const maxTraffic = Math.max(...trafficData);

    return (
        <div className="space-y-8 pb-10">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Dashboard General</h2>
                <p className="text-muted-foreground text-sm mt-1">Resumen del estado del sistema y métricas.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium text-muted-foreground">Visitas Totales</h3>
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                                <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                        <div className="mt-4 flex items-baseline gap-2">
                            <div className="text-3xl font-bold">{stats.visits}</div>
                            <span className="text-xs text-green-500 font-medium">+12% vs last month</span>
                        </div>
                    </div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium text-muted-foreground">Proyectos Activos</h3>
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                                <Briefcase className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                        <div className="mt-4 flex items-baseline gap-2">
                            <div className="text-3xl font-bold">{stats.projects}</div>
                            <span className="text-xs text-muted-foreground">Publicados en portafolio</span>
                        </div>
                    </div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium text-muted-foreground">Estado del Servidor</h3>
                            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                                <div className="h-4 w-4 rounded-full bg-green-500 animate-pulse border-2 border-white dark:border-background" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-xl font-bold capitalize text-green-600 dark:text-green-400">{serverStatus.status}</div>
                            <p className="text-xs text-muted-foreground">Uptime: {serverStatus.uptime}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Traffic Chart (Simple Bar Chart) */}
                <div className="lg:col-span-2 rounded-xl border bg-card p-6 shadow">
                    <div className="mb-6">
                        <h3 className="font-bold text-lg">Tráfico Web (Últimos 7 días)</h3>
                    </div>
                    <div className="h-64 flex items-end justify-between gap-2">
                        {trafficData.map((value, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                <div
                                    className="w-full bg-primary/20 dark:bg-primary/20 rounded-t-lg relative group-hover:bg-primary/40 transition-colors"
                                    style={{ height: `${(value / maxTraffic) * 100}%` }}
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                        {value}
                                    </div>
                                </div>
                                <span className="text-xs text-muted-foreground">Day {i + 1}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* System Resources */}
                <div className="lg:col-span-1 rounded-xl border bg-card p-6 shadow space-y-6">
                    <h3 className="font-bold text-lg">Recursos del Sistema</h3>

                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">CPU Usage</span>
                                <span className="font-medium">{serverStatus.cpu}%</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${serverStatus.cpu}%` }} />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">Memory Usage</span>
                                <span className="font-medium">{serverStatus.memory}%</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${serverStatus.memory}%` }} />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">Storage</span>
                                <span className="font-medium">{serverStatus.storage || '2.4 GB / 5 GB'}</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-orange-500 rounded-full" style={{ width: '45%' }} />
                            </div>
                        </div>
                    </div>

                    <div className="pt-4 border-t">
                        <h4 className="font-medium text-sm mb-3">Logs Recientes</h4>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                <span className="text-muted-foreground">10:42 AM</span>
                                <span>Backup completed success...</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                <span className="text-muted-foreground">09:30 AM</span>
                                <span>New user profile update</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                                <span className="text-muted-foreground">08:15 AM</span>
                                <span>High api latency warning</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
