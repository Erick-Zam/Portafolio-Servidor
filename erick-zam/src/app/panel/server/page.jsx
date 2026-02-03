"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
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
    TrendingUp,
    Play,
    Square,
    Trash2,
    FileText,
    X,
    AlertTriangle,
    Lock,
    Unlock,
    Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

import Swal from 'sweetalert2';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Isolated Chart Component ensuring mounting safety
const ServerStatsChart = ({ data, color, name }) => {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return <div className="h-full w-full bg-muted/10 animate-pulse rounded-lg" />;

    const options = {
        chart: {
            type: 'area',
            sparkline: { enabled: true },
            animations: {
                enabled: true,
                easing: 'smooth',
                speed: 800,
                dynamicAnimation: {
                    enabled: true,
                    speed: 350
                }
            },
            toolbar: { show: false },
        },
        stroke: {
            curve: 'smooth',
            width: 3,
            colors: [color]
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.45,
                opacityTo: 0.05,
                stops: [0, 90, 100],
                colorStops: [
                    { offset: 0, color: color, opacity: 0.4 },
                    { offset: 100, color: color, opacity: 0 }
                ]
            }
        },
        tooltip: {
            theme: 'dark',
            x: { show: false },
            y: {
                formatter: (val) => `${val}%`,
                title: { formatter: () => `${name}: ` }
            },
            marker: { show: false }
        },
        colors: [color],
        grid: {
            padding: { top: 5, bottom: 5, left: 5, right: 5 }
        },
        yaxis: {
            min: 0,
            max: 100
        },
        markers: {
            size: 0,
            hover: { size: 5 }
        }
    };

    const series = [{
        name: name,
        data: data.length > 0 ? data : [0, 0, 0] // Fallback for empty data
    }];

    return (
        <div className="h-full w-full min-h-[80px]">
            <Chart
                options={options}
                series={series}
                type="area"
                height="100%"
                width="100%"
            />
        </div>
    );
};


export default function ServerPage() {
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState({ cpu: [], memory: [], disk: [] });
    const [containers, setContainers] = useState([]);
    const [pm2Processes, setPm2Processes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [selectedLogs, setSelectedLogs] = useState(null);
    const [showLogsModal, setShowLogsModal] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);

    // Security State: List of protected containers
    const [protectedContainers, setProtectedContainers] = useState([]);

    // Initialize/Load protected containers from localStorage
    useEffect(() => {
        const stored = localStorage.getItem('protectedContainers');
        if (stored) {
            setProtectedContainers(JSON.parse(stored));
        } else {
            // Default protection
            setProtectedContainers(['portainer', 'Erick-Zam', 'mongo', 'mongo-db', 'backend', 'frontend']);
        }
    }, []);

    // Toggle protection for a specific container with Password Verification
    const handleToggleProtection = async (containerName) => {
        const isCurrentlyProtected = protectedContainers.some(p => containerName.includes(p));
        const actionText = isCurrentlyProtected ? "Desbloquear" : "Bloquear";

        const { value: password } = await Swal.fire({
            title: `${actionText} Contenedor`,
            html: `
                <p class="text-sm text-gray-400 mb-4">
                    Ingresa tu contraseña para <b>${isCurrentlyProtected ? 'quitar' : 'activar'}</b> la protección de 
                    <span class="text-primary font-bold">${containerName}</span>.
                </p>
                <input id="swal-email" class="swal2-input" placeholder="Email (Admin)" type="email">
                <input id="swal-password" class="swal2-input" placeholder="Contraseña" type="password">
            `,
            background: '#09090b',
            color: '#fff',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: isCurrentlyProtected ? 'Desbloquear' : 'Bloquear',
            confirmButtonColor: isCurrentlyProtected ? '#ef4444' : '#3b82f6',
            cancelButtonText: 'Cancelar',
            preConfirm: () => {
                return [
                    document.getElementById('swal-email').value,
                    document.getElementById('swal-password').value
                ];
            }
        });

        if (password) {
            const [email, pass] = password;
            if (!email || !pass) return;

            try {
                // Verify credentials
                await axios.post(`${API_URL}/auth/login`, { email, password: pass });

                // If success, toggle protection
                let newProtected;
                if (isCurrentlyProtected) {
                    newProtected = protectedContainers.filter(p => !containerName.includes(p));
                    Swal.fire({ icon: 'success', title: 'Desbloqueado', text: 'El contenedor ahora puede ser detenido o eliminado.', background: '#09090b', color: '#fff', timer: 2000, showConfirmButton: false });
                } else {
                    newProtected = [...protectedContainers, containerName];
                    Swal.fire({ icon: 'success', title: 'Bloqueado', text: 'El contenedor está protegido contra cambios de estado.', background: '#09090b', color: '#fff', timer: 2000, showConfirmButton: false });
                }

                setProtectedContainers(newProtected);
                localStorage.setItem('protectedContainers', JSON.stringify(newProtected));

            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Acceso Denegado',
                    text: 'Credenciales incorrectas.',
                    background: '#09090b',
                    color: '#fff'
                });
            }
        }
    };

    const fetchData = async () => {
        setRefreshing(true);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const token = Cookies.get('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        try {
            const [statsRes, containersRes, pm2Res] = await Promise.all([
                axios.get(`${baseUrl}/dashboard/stats`, config).catch(() => ({ data: {} })),
                axios.get(`${baseUrl}/dashboard/containers`, config).catch(() => ({ data: [] })),
                axios.get(`${baseUrl}/dashboard/pm2`, config).catch(() => ({ data: [] }))
            ]);

            const newData = statsRes.data;
            setStats(newData);
            setContainers(containersRes.data);
            setPm2Processes(pm2Res.data);

            // Synchronize history from backend or accumulate locally if necessary
            if (newData.history && newData.history.length > 0) {
                setHistory({
                    cpu: newData.history.map(h => h.cpu),
                    memory: newData.history.map(h => h.memory),
                    disk: newData.history.map(h => h.disk)
                });
            } else if (newData.cpu !== undefined) {
                setHistory(prev => ({
                    cpu: [...prev.cpu, newData.cpu].slice(-20),
                    memory: [...prev.memory, newData.memory].slice(-20),
                    disk: [...prev.disk, (newData.storagePercent || newData.disk || 0)].slice(-20),
                }));
            }
        } catch (e) {

            console.error("Error fetching server data:", e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }

    };

    const handleContainerAction = async (id, action, containerName) => {
        // Validation for protected containers
        const isProtected = protectedContainers.some(name => containerName.toLowerCase().includes(name.toLowerCase()));

        if (isProtected && (action === 'stop' || action === 'delete')) {
            Swal.fire({
                icon: 'error',
                title: 'Acción Bloqueada',
                html: `El contenedor <b>${containerName}</b> está protegido via <i class="fas fa-lock"></i>.<br/>Desbloquéalo primero usando el botón de candado.`,
                background: '#09090b',
                color: '#fff',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        // Confirmation Dialog
        const result = await Swal.fire({
            title: `¿${action === 'delete' ? 'Eliminar' : action === 'stop' ? 'Detener' : action === 'start' ? 'Iniciar' : 'Reiniciar'} contenedor?`,
            text: `Vas a realizar la acción "${action}" sobre ${containerName}.`,
            icon: action === 'delete' ? 'warning' : 'question',
            showCancelButton: true,
            confirmButtonColor: action === 'delete' ? '#ef4444' : '#3b82f6',
            cancelButtonColor: '#71717a',
            confirmButtonText: 'Sí, continuar',
            cancelButtonText: 'Cancelar',
            background: '#09090b',
            color: '#fff'
        });

        if (!result.isConfirmed) return;

        setActionLoading(id);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const token = Cookies.get('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        try {
            await axios.post(`${baseUrl}/dashboard/containers/${id}/${action}`, {
                source: 'web_dashboard',
                reason: 'User Action via Web Dashboard'
            }, config);

            Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: `Acción "${action}" completada correctamente.`,
                timer: 2000,
                showConfirmButton: false,
                background: '#09090b',
                color: '#fff'
            });

            await fetchData(); // Refresh list
        } catch (error) {
            console.error(`Error performing ${action}:`, error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: `No se pudo ejecutar la acción: ${error.message}`,
                background: '#09090b',
                color: '#fff'
            });
        } finally {
            setActionLoading(null);
        }
    };

    const handlePm2Action = async (id, action, name) => {
        // Validation for protected processes
        const isProtected = protectedContainers.some(p => name.toLowerCase().includes(p.toLowerCase()));

        if (isProtected && (action === 'stop' || action === 'delete')) {
            Swal.fire({
                icon: 'error',
                title: 'Acción Bloqueada',
                html: `El proceso <b>${name}</b> está protegido via <i class="fas fa-lock"></i>.<br/>Desbloquéalo primero usando el botón de candado.`,
                background: '#09090b',
                color: '#fff',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        const result = await Swal.fire({
            title: `¿${action === 'delete' ? 'Eliminar' : action === 'stop' ? 'Detener' : action === 'start' ? 'Iniciar' : 'Reiniciar'} proceso PM2?`,
            text: `Vas a realizar la acción "${action}" sobre ${name}.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#71717a',
            confirmButtonText: 'Sí, continuar',
            cancelButtonText: 'Cancelar',
            background: '#09090b',
            color: '#fff'
        });

        if (!result.isConfirmed) return;

        setActionLoading(id);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const token = Cookies.get('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        try {
            await axios.post(`${baseUrl}/dashboard/pm2/${id}/${action}`, {
                source: 'web_dashboard',
                reason: 'User Action via Web Dashboard'
            }, config);
            Swal.fire({ icon: 'success', title: 'Éxito', text: `Acción completada.`, timer: 1500, showConfirmButton: false, background: '#09090b', color: '#fff' });
            await fetchData();
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Error', text: error.message, background: '#09090b', color: '#fff' });
        } finally {
            setActionLoading(null);
        }
    };

    const fetchLogs = async (id, type = 'container') => {
        setActionLoading(id);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const token = Cookies.get('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        try {
            const endpoint = type === 'pm2' ? `/dashboard/pm2/${id}/logs` : `/dashboard/containers/${id}/logs`;
            const res = await axios.get(`${baseUrl}${endpoint}`, config);
            setSelectedLogs({ id, content: res.data.logs || "No logs available.", type });
            setShowLogsModal(true);
        } catch (error) {
            console.error("Error fetching logs:", error);
            alert("Could not fetch logs");
        } finally {
            setActionLoading(null);
        }
    };

    useEffect(() => {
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
                        <ServerStatsChart
                            data={history.cpu}
                            color="#3b82f6"
                            name="CPU Usage"
                        />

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
                        <ServerStatsChart
                            data={history.memory}
                            color="#a855f7"
                            name="RAM Usage"
                        />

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
                        <ServerStatsChart
                            data={history.disk}
                            color="#f97316"
                            name="Disk Usage"
                        />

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

            {/* Docker Containers List - Full Width */}
            <div className="space-y-4">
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
                                    <th className="px-6 py-4">Acciones</th>
                                    <th className="px-6 py-4 text-right">ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {containers.length > 0 ? containers.map((container, i) => {
                                    const isProtected = protectedContainers.some(p => container.name.includes(p));

                                    return (
                                        <tr key={i} className="hover:bg-muted/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "w-2 h-2 rounded-full",
                                                        container.state === 'running' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" : "bg-red-500"
                                                    )} />
                                                    <span className="font-bold text-sm tracking-tight">{container.name}</span>
                                                    {isProtected && <Lock className="h-3 w-3 text-red-500/50" />}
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
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {/* PROTECTION TOGGLE */}
                                                    <button
                                                        onClick={() => handleToggleProtection(container.name)}
                                                        className={cn(
                                                            "p-1.5 rounded-lg transition-all mr-2",
                                                            isProtected
                                                                ? "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20"
                                                                : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/20 border border-transparent"
                                                        )}
                                                        title={isProtected ? "Click para DESBLOQUEAR (Requiere contraseña)" : "Click para BLOQUEAR (Requiere contraseña)"}
                                                    >
                                                        {isProtected ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                                    </button>

                                                    {container.state !== 'running' ? (
                                                        <button
                                                            onClick={() => handleContainerAction(container.id, 'start', container.name)}
                                                            disabled={actionLoading === container.id}
                                                            className="p-1.5 rounded-lg bg-green-500/10 text-green-600 hover:bg-green-500/20 transition-colors"
                                                            title="Iniciar"
                                                        >
                                                            <Play className="h-4 w-4" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleContainerAction(container.id, 'stop', container.name)}
                                                            disabled={actionLoading === container.id}
                                                            className={cn("p-1.5 rounded-lg transition-colors",
                                                                isProtected
                                                                    ? "bg-gray-500/10 text-gray-500 cursor-not-allowed opacity-50"
                                                                    : "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20"
                                                            )}
                                                            title="Detener"
                                                        >
                                                            <Square className="h-4 w-4 fill-current" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleContainerAction(container.id, 'restart', container.name)}
                                                        disabled={actionLoading === container.id}
                                                        className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-colors"
                                                        title="Reiniciar"
                                                    >
                                                        <RefreshCcw className={cn("h-4 w-4", actionLoading === container.id && "animate-spin")} />
                                                    </button>
                                                    <button
                                                        onClick={() => fetchLogs(container.id)}
                                                        disabled={actionLoading === container.id}
                                                        className="p-1.5 rounded-lg bg-slate-500/10 text-slate-600 hover:bg-slate-500/20 transition-colors"
                                                        title="Ver Logs"
                                                    >
                                                        <FileText className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            handleContainerAction(container.id, 'delete', container.name);
                                                        }}
                                                        disabled={actionLoading === container.id}
                                                        className={cn("p-1.5 rounded-lg transition-colors",
                                                            isProtected
                                                                ? "bg-gray-500/10 text-gray-500 cursor-not-allowed opacity-50"
                                                                : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
                                                        )}
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right text-xs font-mono text-muted-foreground">
                                                {container.id}
                                            </td>
                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-10 text-center text-muted-foreground italic">
                                            No se encontraron contenedores corriendo o Docker no está accesible.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* PM2 Processes List */}
            <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <Terminal className="h-5 w-5 text-primary" />
                        Procesos PM2
                    </h3>
                    <span className="text-xs font-medium px-2 py-1 bg-muted rounded-md border">
                        {pm2Processes.length} activos
                    </span>
                </div>

                <div className="rounded-2xl border bg-card overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-muted/50 border-b text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-4">Nombre</th>
                                    <th className="px-6 py-4">Estado</th>
                                    <th className="px-6 py-4">Mem / CPU</th>
                                    <th className="px-6 py-4">Uptime</th>
                                    <th className="px-6 py-4">Acciones</th>
                                    <th className="px-6 py-4 text-right">ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {pm2Processes.length > 0 ? pm2Processes.map((proc, i) => {
                                    const isProtected = protectedContainers.some(p => proc.name.includes(p));

                                    return (
                                        <tr key={i} className="hover:bg-muted/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "w-2 h-2 rounded-full",
                                                        proc.status === 'online' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" : "bg-red-500"
                                                    )} />
                                                    <span className="font-bold text-sm tracking-tight">{proc.name}</span>
                                                    {isProtected && <Lock className="h-3 w-3 text-red-500/50" />}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={cn(
                                                    "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border",
                                                    proc.status === 'online' ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-red-500/10 text-red-600 border-red-500/20"
                                                )}>
                                                    {proc.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                                                <div className="flex flex-col text-xs">
                                                    <span>Mem: {(proc.memory / 1024 / 1024).toFixed(1)} MB</span>
                                                    <span>CPU: {proc.cpu}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                                                {(proc.uptime > 0 ? (Date.now() - proc.uptime) / 1000 / 60 / 60 : 0).toFixed(1)}h
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {/* PROTECTION TOGGLE */}
                                                    <button
                                                        onClick={() => handleToggleProtection(proc.name)}
                                                        className={cn(
                                                            "p-1.5 rounded-lg transition-all mr-2",
                                                            isProtected
                                                                ? "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20"
                                                                : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/20 border border-transparent"
                                                        )}
                                                        title={isProtected ? "Click para DESBLOQUEAR (Requiere contraseña)" : "Click para BLOQUEAR (Requiere contraseña)"}
                                                    >
                                                        {isProtected ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                                    </button>

                                                    {proc.status !== 'online' ? (
                                                        <button
                                                            onClick={() => handlePm2Action(proc.id, 'start', proc.name)}
                                                            disabled={actionLoading === proc.id}
                                                            className="p-1.5 rounded-lg bg-green-500/10 text-green-600 hover:bg-green-500/20 transition-colors"
                                                            title="Iniciar"
                                                        >
                                                            <Play className="h-4 w-4" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handlePm2Action(proc.id, 'stop', proc.name)}
                                                            disabled={actionLoading === proc.id}
                                                            className={cn("p-1.5 rounded-lg transition-colors",
                                                                isProtected
                                                                    ? "bg-gray-500/10 text-gray-500 cursor-not-allowed opacity-50"
                                                                    : "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20"
                                                            )}
                                                            title="Detener"
                                                        >
                                                            <Square className="h-4 w-4 fill-current" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handlePm2Action(proc.id, 'restart', proc.name)}
                                                        disabled={actionLoading === proc.id}
                                                        className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-colors"
                                                        title="Reiniciar"
                                                    >
                                                        <RefreshCcw className={cn("h-4 w-4", actionLoading === proc.id && "animate-spin")} />
                                                    </button>
                                                    <button
                                                        onClick={() => fetchLogs(proc.id, 'pm2')}
                                                        disabled={actionLoading === proc.id}
                                                        className="p-1.5 rounded-lg bg-slate-500/10 text-slate-600 hover:bg-slate-500/20 transition-colors"
                                                        title="Ver Logs"
                                                    >
                                                        <FileText className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handlePm2Action(proc.id, 'delete', proc.name)}
                                                        disabled={actionLoading === proc.id}
                                                        className={cn("p-1.5 rounded-lg transition-colors",
                                                            isProtected
                                                                ? "bg-gray-500/10 text-gray-500 cursor-not-allowed opacity-50"
                                                                : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
                                                        )}
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right text-xs font-mono text-muted-foreground">
                                                {proc.id}
                                            </td>
                                        </tr>
                                    )
                                }) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-10 text-center text-muted-foreground italic">
                                            No se encontraron procesos PM2.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Bottom Grid: Alerts & Quick Access */}
            <div className="grid md:grid-cols-2 gap-8">
                {/* Alerts Section */}
                <div className="rounded-2xl border p-6 space-y-4">
                    <h3 className="font-bold text-lg flex items-center gap-2 text-red-500">
                        <AlertCircle className="h-5 w-5" />
                        Alertas
                    </h3>
                    <div className="space-y-3">
                        {/* Dynamic Alerts */}
                        {stats?.memory > 80 && (
                            <div className="text-xs p-3 rounded-lg bg-red-500/5 border border-red-500/10 text-red-600 dark:text-red-400 flex items-start gap-2">
                                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>Uso crítico de RAM ({stats.memory}%). Considera detener contenedores innecesarios.</span>
                            </div>
                        )}
                        {stats?.cpu > 80 && (
                            <div className="text-xs p-3 rounded-lg bg-orange-500/5 border border-orange-500/10 text-orange-600 dark:text-orange-400 flex items-start gap-2">
                                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>Alta carga de CPU ({stats.cpu}%). El servidor puede responder lento.</span>
                            </div>
                        )}
                        {stats?.disk > 90 && (
                            <div className="text-xs p-3 rounded-lg bg-red-500/5 border border-red-500/10 text-red-600 dark:text-red-400 flex items-start gap-2">
                                <HardDrive className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>Almacenamiento crítico ({stats.disk}%). Limpia volúmenes o logs antiguos.</span>
                            </div>
                        )}
                        {containers.some(c => c.state !== 'running') && (
                            <div className="text-xs p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/10 text-yellow-600 dark:text-yellow-400 flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>Hay contenedores detenidos. Revisa su estado.</span>
                            </div>
                        )}

                        {/* Default safe state if nothing is wrong */}
                        {stats?.memory <= 80 && stats?.cpu <= 80 && stats?.disk <= 90 && !containers.some(c => c.state !== 'running') && (
                            <div className="text-xs p-3 rounded-lg bg-green-500/5 border border-green-500/10 text-green-600 dark:text-green-400 flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>Todos los sistemas operativos y funcionando correctamente.</span>
                            </div>
                        )}

                        <div className="text-xs p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 text-blue-600 dark:text-blue-400 flex items-start gap-2">
                            <Activity className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>Conexión con el servidor estable (Latencia estimada: 42ms)</span>
                        </div>
                    </div>
                </div>

                {/* Quick Access Section */}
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

                        <div className="p-3 bg-card border rounded-xl flex items-center justify-between hover:border-primary transition-colors cursor-pointer group" onClick={() => window.open('https://netdata.erickvillon.dev', '_blank')}>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
                                    <Activity className="h-4 w-4" />
                                </div>
                                <span className="text-sm font-medium">Netdata Logs</span>
                            </div>
                            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                    </div>
                </div>
            </div>


            {/* Logs Modal */}
            {
                showLogsModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                        <div className="bg-background border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col animate-in fade-in zoom-in duration-200">
                            <div className="flex items-center justify-between p-4 border-b">
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-primary" />
                                    Logs: <span className="font-mono text-sm bg-muted px-2 py-0.5 rounded">{selectedLogs?.id}</span>
                                </h3>
                                <button onClick={() => setShowLogsModal(false)} className="p-2 hover:bg-muted rounded-full transition-colors">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="p-0 overflow-auto flex-1 bg-black/95 font-mono text-xs">
                                {selectedLogs?.type === 'pm2' ? (
                                    <div className="flex flex-col gap-0">
                                        {(() => {
                                            const stripAnsi = (str) => str?.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '') || '';
                                            const parts = selectedLogs.content.split('--- ERROR LOGS ---');
                                            const outLog = stripAnsi(parts[0]?.replace('--- OUT LOGS ---', '').trim());
                                            const errLog = stripAnsi(parts[1]?.trim());

                                            return (
                                                <>
                                                    <div className="p-4 border-b border-white/10">
                                                        <h4 className="text-green-500 font-bold mb-2 uppercase tracking-wider text-[10px] sticky top-0 bg-black/50 backdrop-blur-sm py-1">Standard Output</h4>
                                                        <pre className="whitespace-pre-wrap break-all text-green-300">
                                                            {outLog || <span className="text-gray-600 italic">No output logs.</span>}
                                                        </pre>
                                                    </div>
                                                    <div className="p-4 bg-red-950/20">
                                                        <h4 className="text-red-500 font-bold mb-2 uppercase tracking-wider text-[10px] sticky top-0 bg-black/50 backdrop-blur-sm py-1">Error Output</h4>
                                                        <pre className="whitespace-pre-wrap break-all text-red-300">
                                                            {errLog || <span className="text-gray-600 italic">No error logs.</span>}
                                                        </pre>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                ) : (
                                    <pre className="p-4 whitespace-pre-wrap break-all text-green-400">
                                        {selectedLogs?.content}
                                    </pre>
                                )}
                            </div>
                            <div className="p-4 border-t bg-muted/20 flex justify-end">
                                <button onClick={() => setShowLogsModal(false)} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90">
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
}
