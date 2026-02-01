export interface Stats {
    cpu: number;
    memory: number;
    disk: number;
    uptime: string;
    status: 'operational' | 'degraded' | 'maintenance' | 'outage';
    os?: {
        platform: string;
        distro: string;
        release: string;
        hostname: string;
        arch?: string;
        cpus?: number;
    };
}

export interface Container {
    id: string;
    name: string;
    status: string;
    state: 'running' | 'exited' | 'dead';
}

export interface Pm2Process {
    id: number;
    name: string;
    status: 'online' | 'stopped' | 'errored';
    memory: number;
    cpu: number;
    uptime: number;
    restarts: number;
}
