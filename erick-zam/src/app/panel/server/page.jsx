"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
    Activity,
    Server,
    Container,
    HardDrive,
    Cpu,
    ExternalLink,
    Terminal,
    RefreshCcw,
    CheckCircle2,
    AlertCircle,
    TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function ServerPage() {
    const [stats, setStats] = useState(null);
    const [containers, setContainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        setRefreshing(true);
        // Ensure we use the correct URL for client-side fetches
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        try {
            const [statsRes, containersRes] = await Promise.all([
                axios.get(`${baseUrl}/dashboard/stats`).catch(() => ({ data: {} })),
                axios.get(`${baseUrl}/dashboard/containers`).catch(() => ({ data: [] }))
            ]);
            setStats(statsRes.data);
            setContainers(containersRes.data);
        } catch (e) {
            console.error("Error fetching server data:", e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <RefreshCcw className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">Conectando con el servidor...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text">Monitoreo del Servidor</h2>
                    <p className="text-muted-foreground text-sm mt-1 font-medium italic">
                        Estado en tiempo real de Erick-Zam (DigitalOcean Droplet)
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchData}
                        disabled={refreshing}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border bg-background/50 backdrop-blur-md hover:bg-muted transition-all active:scale-95 disabled:opacity-50"
                    >
                        <RefreshCcw className={cn("h-4 w-4", refreshing && "animate-spin")} />
                        <span className="text-sm font-bold">Actualizar</span>
                    </button>
                    <a
                        href="https://docker.erickvillon.dev"
                        target="_blank"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95"
                    >
                        <ExternalLink className="h-4 w-4" />
                        <span className="text-sm font-bold">Ir a Portainer</span>
                    </a>
                </div>
            </div>

            {/* Health Grid - Bento Style */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* CPU Card */}
                <div className="rounded-3xl border bg-card/50 backdrop-blur-sm p-6 shadow-sm border-white/5 flex flex-col group hover:border-primary/20 transition-all min-w-0">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                                <Cpu className="h-5 w-5 text-blue-500" />
                            </div>
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">CPU Loading</span>
                        </div>
                        <div className="text-2xl font-black text-blue-500">{stats?.cpu || 0}%</div>
                    </div>

                    <div className="h-[100px] w-full mt-4">
                        {mounted && (
                            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                <AreaChart data={stats?.history || []}>
                                    <defs>
                                        <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888805" />
                                    <XAxis dataKey="time" hide />
                                    <YAxis hide domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ background: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '11px' }}
                                        itemStyle={{ color: '#3b82f6' }}
                                    />
                                    <Area type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" animationDuration={1000} isAnimationActive={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* RAM Card */}
                <div className="rounded-3xl border bg-card/50 backdrop-blur-sm p-6 shadow-sm border-white/5 flex flex-col group hover:border-purple-500/20 transition-all min-w-0">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-purple-500/10 rounded-2xl border border-purple-500/20">
                                <Activity className="h-5 w-5 text-purple-500" />
                            </div>
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">RAM Memory</span>
                        </div>
                        <div className="text-2xl font-black text-purple-500">{stats?.memory || 0}%</div>
                    </div>

                    <div className="h-[100px] w-full mt-4">
                        {mounted && (
                            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                <AreaChart data={stats?.history || []}>
                                    <defs>
                                        <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888805" />
                                    <XAxis dataKey="time" hide />
                                    <YAxis hide domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ background: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '11px' }}
                                        itemStyle={{ color: '#a855f7' }}
                                    />
                                    <Area type="monotone" dataKey="memory" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorMem)" animationDuration={1000} isAnimationActive={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Disk Card */}
                <div className="rounded-3xl border bg-card/50 backdrop-blur-sm p-6 shadow-sm border-white/5 flex flex-col group hover:border-orange-500/20 transition-all min-w-0">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-orange-500/10 rounded-2xl border border-orange-500/20">
                                <HardDrive className="h-5 w-5 text-orange-500" />
                            </div>
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Disk Storage</span>
                        </div>
                        <div className="text-2xl font-black text-orange-500">{stats?.storagePercent || stats?.disk || 0}%</div>
                    </div>

                    <div className="h-[100px] w-full mt-4">
                        {mounted && (
                            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                <AreaChart data={stats?.history || []}>
                                    <defs>
                                        <linearGradient id="colorDisk" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888805" />
                                    <XAxis dataKey="time" hide />
                                    <YAxis hide domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ background: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '11px' }}
                                        itemStyle={{ color: '#f97316' }}
                                    />
                                    <Area type="monotone" dataKey="disk" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorDisk)" animationDuration={1000} isAnimationActive={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="flex items-center gap-4 p-4 rounded-2xl border bg-card/30 backdrop-blur-sm">
                    <div className="p-3 bg-muted rounded-xl border border-white/5"><Server className="w-5 h-5 text-muted-foreground" /></div>
                    <div>
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter opacity-70">Server Uptime</p>
                        <p className="text-sm font-bold tracking-tight">{stats?.uptime || '---'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-2xl border bg-card/30 backdrop-blur-sm">
                    <div className="p-3 bg-muted rounded-xl border border-white/5"><HardDrive className="w-5 h-5 text-muted-foreground" /></div>
                    <div>
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter opacity-70">Used vs Total Space</p>
                        <p className="text-sm font-bold tracking-tight">{stats?.storage || '---'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-2xl border bg-card/30 backdrop-blur-sm">
                    <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20"><CheckCircle2 className="w-5 h-5 text-green-500" /></div>
                    <div>
                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter opacity-70">Operational Status</p>
                        <p className="text-sm font-bold text-green-500 uppercase tracking-tighter">Running Smoothly</p>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Docker Containers List */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold flex items-center gap-2">
                            <Container className="h-5 w-5 text-primary" />
                            Contenedores Docker
                        </h3>
                        <span className="text-xs font-medium px-2 py-1 bg-muted rounded-md border">
                            {containers.length} activos
                        </span>
                    </div>

                    <div className="rounded-2xl border bg-card overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-muted/50 border-b text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                                    <tr>
                                        <th className="px-6 py-4">Nombre</th>
                                        <th className="px-6 py-4">Estado</th>
                                        <th className="px-6 py-4">Uptime / Status</th>
                                        <th className="px-6 py-4 text-right">ID</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {containers.length > 0 ? containers.map((container, i) => (
                                        <tr key={i} className="hover:bg-muted/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "w-2 h-2 rounded-full",
                                                        container.state === 'running' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" : "bg-red-500"
                                                    )} />
                                                    <span className="font-bold text-sm tracking-tight">{container.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={cn(
                                                    "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border",
                                                    container.state === 'running' ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-red-500/10 text-red-600 border-red-500/20"
                                                )}>
                                                    {container.state}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                                                {container.status}
                                            </td>
                                            <td className="px-6 py-4 text-right text-xs font-mono text-muted-foreground">
                                                {container.id}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-10 text-center text-muted-foreground italic">
                                                No se encontraron contenedores corriendo o Docker no está accesible.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Quick Info & Actions */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="rounded-2xl border bg-gradient-to-br from-indigo-500/5 to-purple-500/10 p-6 space-y-4">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <Terminal className="h-5 w-5" />
                            Acceso Directo
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Para una gestión avanzada, logs detallados y consola SSH, utiliza el panel de Portainer.
                        </p>
                        <div className="space-y-2">
                            <div className="p-3 bg-card border rounded-xl flex items-center justify-between hover:border-primary transition-colors cursor-pointer group" onClick={() => window.open('https://docker.erickvillon.dev', '_blank')}>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                                        <Container className="h-4 w-4" />
                                    </div>
                                    <span className="text-sm font-medium">Portainer UI</span>
                                </div>
                                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>

                            <div className="p-3 bg-card border rounded-xl flex items-center justify-between hover:border-primary transition-colors cursor-pointer group">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
                                        <Activity className="h-4 w-4" />
                                    </div>
                                    <span className="text-sm font-medium">Netdata Logs</span>
                                </div>
                                <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground italic">Próximamente</span>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border p-6 space-y-4">
                        <h3 className="font-bold text-lg flex items-center gap-2 text-red-500">
                            <AlertCircle className="h-5 w-5" />
                            Alertas
                        </h3>
                        <div className="space-y-3">
                            <div className="text-xs p-3 rounded-lg bg-red-500/5 border border-red-500/10 text-red-600 dark:text-red-400">
                                El uso de RAM está por encima del 50%. Considera optimizar los contenedores si llega al 90%.
                            </div>
                            <div className="text-xs p-3 rounded-lg bg-green-500/5 border border-green-500/10 text-green-600 dark:text-green-400">
                                Conexión con el servidor estable (Latencia: 42ms)
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
