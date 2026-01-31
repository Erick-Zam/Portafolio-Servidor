"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { Eye, Briefcase, Activity } from 'lucide-react';

export default function PanelPage() {
    const [stats, setStats] = useState({ visits: 0, projects: 0, messages: 0 });
    const [serverStatus, setServerStatus] = useState({
        cpu: 0,
        memory: 0,
        uptime: "-",
        status: "checking..."
    });

    const [activities, setActivities] = useState([]);
    const [trafficHistory, setTrafficHistory] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const token = Cookies.get('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            try {
                const [profileRes, projectsRes, statsRes, activitiesRes, messagesRes] = await Promise.all([
                    axios.get(`${API_URL}/profile`, config).catch(() => ({ data: {} })),
                    axios.get(`${API_URL}/projects`, config).catch(() => ({ data: [] })),
                    axios.get(`${API_URL}/dashboard/stats`, config).catch(() => ({ data: {} })),
                    axios.get(`${API_URL}/activity-logs?limit=5`, config).catch(() => ({ data: [] })),
                    axios.get(`${API_URL}/messages`, config).catch(() => ({ data: [] }))
                ]);

                setStats({
                    visits: profileRes.data.visits || 0,
                    projects: projectsRes.data.length || 0,
                    messages: messagesRes.data.length || 0
                });

                if (statsRes.data.cpu !== undefined) {
                    setServerStatus(statsRes.data);
                }

                if (statsRes.data.visitsHistory) {
                    // Pad with last 7 days if needed or just use what we have.
                    // For UI consistency let's ensure we always have 7 days.
                    const history = statsRes.data.visitsHistory;
                    const last7Days = [];
                    for (let i = 6; i >= 0; i--) {
                        const d = new Date();
                        d.setDate(d.getDate() - i);
                        const dateStr = d.toISOString().split('T')[0];
                        const found = history.find(h => h.date === dateStr);
                        last7Days.push({
                            date: dateStr,
                            label: d.toLocaleDateString('es-ES', { weekday: 'short' }), // e.g. "lun"
                            visits: found ? found.visits : 0
                        });
                    }
                    setTrafficHistory(last7Days);
                }

                if (Array.isArray(activitiesRes.data)) {
                    setActivities(activitiesRes.data);
                }
            } catch (e) {
                console.error(e);
            }
        };
        fetchData();
        const interval = setInterval(fetchData, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    const maxTraffic = Math.max(...trafficHistory.map(d => d.visits), 10); // Minimum scale of 10 if all 0

    return (
        <div className="space-y-8 pb-10">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Dashboard General</h2>
                <p className="text-muted-foreground text-sm mt-1">Resumen del estado del sistema y métricas.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
                            <span className="text-xs text-green-500 font-medium">+1 Hoy</span>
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
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6 flex flex-col justify-between hover:shadow-md transition-shadow group">
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-muted-foreground">Estado del Servidor</h3>
                            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                                <div className="h-4 w-4 rounded-full bg-green-500 animate-pulse border-2 border-white dark:border-background" />
                            </div>
                        </div>
                        <div>
                            <div className="text-xl font-bold capitalize text-green-600 dark:text-green-400 flex items-center gap-2">
                                {serverStatus.status || 'Checking...'}
                            </div>
                            <p className="text-xs text-muted-foreground font-mono mt-1">Uptime: {serverStatus.uptime}</p>

                            {serverStatus.os && (
                                <div className="mt-4 pt-4 border-t space-y-1.5">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">Host:</span>
                                        <span className="font-mono">{serverStatus.os.hostname}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">System:</span>
                                        <span>{serverStatus.os.platform} ({serverStatus.os.arch})</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">Specs:</span>
                                        <span>{serverStatus.os.cpus} Cores / {serverStatus.os.totalMemGb} GB RAM</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="rounded-xl border bg-card text-card-foreground shadow p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium text-muted-foreground">Mensajes</h3>
                            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                                <Activity className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                            </div>
                        </div>
                        <div className="mt-4 flex items-baseline gap-2">
                            <div className="text-3xl font-bold">{stats.messages}</div>
                            <span className="text-xs text-muted-foreground">Recibidos</span>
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
                        {trafficHistory.map((day, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                                <div
                                    className="w-full bg-emerald-500 dark:bg-emerald-500/80 rounded-t-md relative group-hover:bg-emerald-400 transition-all duration-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                                    style={{ height: `${(day.visits / maxTraffic) * 100}%` }}
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity border font-bold pointer-events-none">
                                        {day.visits} visitas
                                    </div>
                                </div>
                                <span className="text-xs text-muted-foreground font-medium capitalize">{day.label}</span>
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
                                <span className="font-medium">{serverStatus.storage || '---'}</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-orange-500 rounded-full" style={{ width: `${serverStatus.storagePercent || serverStatus.disk || 0}%` }} />
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Activity Logs Section - Full Width Card */}
            <div className="rounded-xl border bg-card p-6 shadow">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <Activity className="h-5 w-5 text-primary" />
                        Registro de Actividad
                    </h3>
                    <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                        Últimos {activities.length} eventos
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <div className="space-y-4">
                        {activities.length > 0 ? activities.map((log, i) => (
                            <div key={i} className="flex gap-4 items-start p-4 hover:bg-muted/30 rounded-lg transition-colors border border-transparent hover:border-muted cursor-default group">
                                <div className={`mt-1.5 w-3 h-3 rounded-full shrink-0 shadow-sm ${log.action.includes('DELETE') || log.action.includes('fail') ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' :
                                    log.action.includes('UPDATE') || log.action.includes('EDIT') ? 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.4)]' :
                                        'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]'
                                    }`} />
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
                                    <div className="md:col-span-3">
                                        <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                                            {log.action.replace(/_/g, ' ')}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5 font-mono opacity-80">
                                            {log.user || 'System'}
                                        </p>
                                    </div>
                                    <div className="md:col-span-7">
                                        <p className="text-sm text-muted-foreground leading-snug">
                                            {log.description}
                                        </p>
                                    </div>
                                    <div className="md:col-span-2 text-right md:text-right">
                                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap bg-secondary/50 px-2 py-1 rounded">
                                            {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center py-12 flex flex-col items-center gap-3 text-muted-foreground/50 border-2 border-dashed rounded-xl bg-muted/5">
                                <Activity className="h-10 w-10 opacity-20" />
                                <span className="text-sm font-medium">Sin actividad reciente registrada en el sistema.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
