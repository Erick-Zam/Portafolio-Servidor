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
    TrendingUp,
    Play,
    Square,
    Trash2,
    FileText,
    X,
    AlertTriangle,
    Lock,
    Unlock,
    Shield,
    ShieldAlert,
    Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Swal from 'sweetalert2';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Isolated Chart Component ensuring mounting safety
const ServerStatsChart = ({ data, dataKey, color, gradientId }) => {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return <div className="h-full w-full bg-muted/10 animate-pulse rounded-lg" />;

    return (
        <div style={{ width: '100%', height: '100%', minHeight: 1 }}>
            <ResponsiveContainer width="100%" height="100%" debounce={50}>
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#88888805" />
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                        contentStyle={{ background: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '11px' }}
                        itemStyle={{ color: color }}
                    />
                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke={color}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill={`url(#${gradientId})`}
                        animationDuration={1500}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default function ServerPage() {
    const [stats, setStats] = useState(null);
    const [containers, setContainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [selectedLogs, setSelectedLogs] = useState(null);
    const [showLogsModal, setShowLogsModal] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);

    // New States for Security
    const [isAdminMode, setIsAdminMode] = useState(false);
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

    const toggleAdminMode = async () => {
        if (isAdminMode) {
            setIsAdminMode(false);
            Swal.fire({
                icon: 'info',
                title: 'Modo Seguro Activado',
                text: 'La protección de contenedores está activa nuevamente.',
                background: '#09090b',
                color: '#fff',
                timer: 2000,
                showConfirmButton: false
            });
            return;
        }

        const { value: formValues } = await Swal.fire({
            title: 'Desbloquear Gestión',
            html: `
                <p class="text-sm text-gray-400 mb-4">Ingresa tus credenciales para administrar protecciones.</p>
                <input id="swal-email" class="swal2-input" placeholder="Email" type="email">
                <input id="swal-password" class="swal2-input" placeholder="Contraseña" type="password">
            `,
            background: '#09090b',
            color: '#fff',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Desbloquear',
            confirmButtonColor: '#3b82f6',
            cancelButtonText: 'Cancelar',
            preConfirm: () => {
                return [
                    document.getElementById('swal-email').value,
                    document.getElementById('swal-password').value
                ];
            }
        });

        if (formValues) {
            const [email, password] = formValues;
            if (!email || !password) {
                Swal.fire({ icon: 'warning', title: 'Faltan datos', background: '#09090b', color: '#fff' });
                return;
            }

            try {
                await axios.post(`${API_URL}/auth/login`, { email, password });
                setIsAdminMode(true);
                Swal.fire({
                    icon: 'success',
                    title: 'Modo Admin Activado',
                    text: 'Ahora puedes editar protecciones y forzar acciones.',
                    background: '#09090b',
                    color: '#fff',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error("Auth failed:", error);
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

    const toggleProtection = (containerName) => {
        if (!isAdminMode) return;

        let newProtected;
        // Use simpler logic: exact match or includes? Let's check against name.
        if (protectedContainers.includes(containerName)) {
            newProtected = protectedContainers.filter(p => p !== containerName);
        } else {
            newProtected = [...protectedContainers, containerName];
        }

        setProtectedContainers(newProtected);
        localStorage.setItem('protectedContainers', JSON.stringify(newProtected));
    };

    const fetchData = async () => {
        setRefreshing(true);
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

    const handleContainerAction = async (id, action, containerName) => {
        // Validation for protected containers
        const isProtected = !isAdminMode && protectedContainers.some(name => containerName.toLowerCase().includes(name.toLowerCase()));

        if (isProtected && (action === 'stop' || action === 'delete')) {
            Swal.fire({
                icon: 'error',
                title: 'Acción Bloqueada',
                text: `El contenedor "${containerName}" está protegido. Desbloquea el panel para realizar esta acción.`,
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
        try {
            await axios.get(`${baseUrl}/dashboard/containers/${id}/${action}`);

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

    const fetchLogs = async (id) => {
        setActionLoading(id);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        try {
            const res = await axios.get(`${baseUrl}/dashboard/containers/${id}/logs`);
            setSelectedLogs({ id, content: res.data.logs || "No logs available." });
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
                        onClick={toggleAdminMode}
                        className={cn(
                            "inline-flex items-center gap-2 px-4 py-2 rounded-xl border transition-all active:scale-95 shadow-lg",
                            isAdminMode
                                ? "bg-red-500 text-white border-red-600 hover:bg-red-600 shadow-red-500/20"
                                : "bg-background/50 backdrop-blur-md hover:bg-muted border-input"
                        )}
                        title={isAdminMode ? "Bloquear Gestión" : "Desbloquear Gestión"}
                    >
                        {isAdminMode ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                        <span className="text-sm font-bold">{isAdminMode ? "Desbloqueado" : "Bloqueado"}</span>
                    </button>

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
                            data={stats?.history || []}
                            dataKey="cpu"
                            color="#3b82f6"
                            gradientId="colorCpu"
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
                            data={stats?.history || []}
                            dataKey="memory"
                            color="#a855f7"
                            gradientId="colorMem"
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
                            data={stats?.history || []}
                            dataKey="disk"
                            color="#f97316"
                            gradientId="colorDisk"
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
                                    {isAdminMode && <th className="px-6 py-4 text-center">Protección</th>}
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
                                                    {isProtected && !isAdminMode && (
                                                        <Shield className="h-3 w-3 text-blue-500/60" />
                                                    )}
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
                                                                (isProtected && !isAdminMode)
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
                                                            (isProtected && !isAdminMode)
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
                                            {isAdminMode && (
                                                <td className="px-6 py-4 text-center">
                                                    <button
                                                        onClick={() => toggleProtection(container.name)}
                                                        className={cn(
                                                            "p-2 rounded-lg transition-all",
                                                            isProtected ? "bg-blue-500/20 text-blue-500" : "bg-muted text-muted-foreground hover:bg-blue-500/10 hover:text-blue-500"
                                                        )}
                                                        title={isProtected ? "Desproteger" : "Proteger"}
                                                    >
                                                        {isProtected ? <Shield className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan={isAdminMode ? "6" : "5"} className="px-6 py-10 text-center text-muted-foreground italic">
                                            No se encontraron contenedores corriendo o Docker no está accesible.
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
                            <div className="p-0 overflow-auto flex-1 bg-black/95 text-green-400 font-mono text-xs">
                                <pre className="p-4 whitespace-pre-wrap break-all">
                                    {selectedLogs?.content}
                                </pre>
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
        </div >
    );
}
