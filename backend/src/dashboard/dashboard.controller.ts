import { Controller, Get, Param, UseGuards, Post, Body } from '@nestjs/common';
import * as os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import Docker from 'dockerode';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { DashboardService } from './dashboard.service';

const execAsync = promisify(exec);

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    private docker: Docker;

    constructor(
        private activityLogsService: ActivityLogsService,
        private dashboardService: DashboardService
    ) {
        this.docker = new Docker({ socketPath: '/var/run/docker.sock' });
    }

    private statsHistoryBuffer: any[] = [];

    @Get('stats')
    async getStats() {
        const platform = os.platform();
        let totalMem = os.totalmem();
        let freeMem = os.freemem();
        let memUsage = 0;

        if (platform === 'linux') {
            try {
                const { stdout } = await execAsync("free -b | grep Mem:");
                const parts = stdout.split(/\s+/);
                const total = parseInt(parts[1]);
                const available = parseInt(parts[6]);
                const used = total - available;
                memUsage = Math.round((used / total) * 100);
                totalMem = total;
            } catch (e) {
                memUsage = Math.round(((totalMem - freeMem) / totalMem) * 100);
            }
        } else {
            memUsage = Math.round(((totalMem - freeMem) / totalMem) * 100);
        }

        let cpuUsage = 0;
        if (platform === 'linux') {
            const loadAvg = os.loadavg()[0];
            const cores = os.cpus().length;
            cpuUsage = Math.min(Math.round((loadAvg / cores) * 100), 100);
        } else {
            const cpus = os.cpus();
            let totalIdle = 0, totalTick = 0;
            cpus.forEach(cpu => {
                for (const type in cpu.times) {
                    totalTick += cpu.times[type];
                }
                totalIdle += cpu.times.idle;
            });
            cpuUsage = Math.round(100 - (100 * totalIdle / totalTick));
        }

        let storageRaw = { used: '0', total: '0', percent: 0 };
        if (platform === 'linux') {
            try {
                const { stdout } = await execAsync("df -h / | tail -1 | awk '{print $3 \"|\" $2 \"|\" $5}'");
                const [used, total, percent] = stdout.trim().replace('%', '').split('|');
                storageRaw = { used, total, percent: parseInt(percent) };
            } catch (e) { }
        }

        const currentStat = {
            cpu: cpuUsage,
            memory: memUsage,
            disk: storageRaw.percent,
            time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };

        this.statsHistoryBuffer.push({ ...currentStat });
        if (this.statsHistoryBuffer.length > 50) this.statsHistoryBuffer.shift();

        const visitsHistory = await this.dashboardService.getLast7Days();

        return {
            ...currentStat,
            history: this.statsHistoryBuffer,
            uptime: this.getUptime(),
            status: 'operational',
            storage: `${storageRaw.used} / ${storageRaw.total}`,
            storagePercent: storageRaw.percent,
            visitsHistory,
            os: {
                platform: platform === 'win32' ? 'Windows' : 'Linux',
                distro: platform === 'linux' ? 'Ubuntu/Debian' : 'Windows Server',
                release: os.release(),
                hostname: os.hostname(),
                arch: os.arch(),
                cpus: os.cpus().length,
                totalMemGb: (totalMem / 1024 / 1024 / 1024).toFixed(1)
            }
        };
    }

    private getUptime() {
        const uptime = os.uptime();
        const days = Math.floor(uptime / (3600 * 24));
        const hours = Math.floor((uptime % (3600 * 24)) / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        return `${days}d ${hours}h ${minutes}m`;
    }

    @Get('logs')
    getLogs() {
        return [{ time: 'System', type: 'info', message: 'Monitoring service active' }];
    }

    @Get('containers')
    async getContainers() {
        try {
            const containers = await this.docker.listContainers({ all: true });

            let services: any[] = [];
            try {
                services = await this.docker.listServices();
            } catch (e) { }

            const result: any[] = [];

            // 1. Map running containers first
            const containerMap = new Map<string, any[]>();
            containers.forEach((c: any) => {
                const labels = c.Labels || {};
                const serviceId = labels['com.docker.swarm.service.id'];

                // Keep standalone containers OR running swarm containers
                // Filter out 'exited' Swarm containers (ghosts)
                if ((!serviceId) || (serviceId && c.State === 'running')) {
                    const item = {
                        id: c.Id.substring(0, 12),
                        name: c.Names[0].replace(/^\//, ''),
                        status: c.Status,
                        state: c.State,
                        serviceId: serviceId
                    };
                    result.push(item);

                    if (serviceId) {
                        if (!containerMap.has(serviceId)) containerMap.set(serviceId, []);
                        containerMap.get(serviceId)?.push(item);
                    }
                }
            });

            // 2. Add Services logic to fill gaps
            for (const service of services) {
                const spec = service.Spec;
                const mode = spec.Mode;
                const replicas = mode?.Replicated?.Replicas;
                const serviceId = service.ID;

                // Case A: Service is STOPPED (0 replicas) -> Show as Paused Service
                if (replicas === 0) {
                    // Check if we already have it (unlikely if filtered above, but safety first)
                    const existing = result.find(c => c.serviceId === serviceId);
                    if (!existing) {
                        result.push({
                            id: serviceId,
                            name: spec.Name,
                            status: 'Service Paused (0 Replicas)',
                            state: 'exited',
                            serviceId: serviceId,
                            isService: true
                        });
                    }
                }
                // Case B: Should be running but NO running container found (Crash loop / Starting)
                else if (replicas > 0 && (!containerMap.has(serviceId) || containerMap.get(serviceId)?.length === 0)) {
                    // Find the most recent container even if exited, to show error state
                    const stalledContainer = containers.find((c: any) => c.Labels?.['com.docker.swarm.service.id'] === serviceId);
                    if (stalledContainer) {
                        result.push({
                            id: stalledContainer.Id.substring(0, 12),
                            name: stalledContainer.Names[0].replace(/^\//, ''),
                            status: 'Failing / Starting...',
                            state: stalledContainer.State,
                            serviceId: serviceId
                        });
                    } else {
                        // Service exists but no container at all yet
                        result.push({
                            id: serviceId,
                            name: spec.Name,
                            status: 'Pending allocation...',
                            state: 'created',
                            serviceId: serviceId,
                            isService: true
                        });
                    }
                }
            }

            return result;

        } catch (e) {
            console.error("Dockerode Error:", e);
            return [];
        }
    }

    @Get('containers/:id/logs')
    async getContainerLogs(@Param('id') id: string) {
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]+$/.test(id)) return { logs: "Invalid ID" };

        try {
            const container = this.docker.getContainer(id);
            try {
                await container.inspect();
                const logsBuffer = await container.logs({ follow: false, stdout: true, stderr: true, tail: 100, timestamps: false });
                return { logs: logsBuffer.toString('utf8') };
            } catch (e) {
                return { logs: "Service is stopped or container not found. No live logs available." };
            }
        } catch (e) {
            return { logs: `Error: ${e.message}` };
        }
    }

    @Post('containers/:id/:action')
    async containerAction(@Param('id') id: string, @Param('action') action: 'start' | 'stop' | 'restart' | 'delete', @Body() body: any) {
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]+$/.test(id)) throw new Error("Invalid ID");
        const allowedActions = ['start', 'stop', 'restart', 'delete'];
        if (!allowedActions.includes(action)) throw new Error("Invalid action - " + action);

        const source = body?.source ? `(${body.source})` : '(API)';
        const reason = body?.reason || '';
        const user = body?.user || 'Admin';

        try {
            let targetServiceId: string | null = null;
            let targetContainer: Docker.Container | null = null;

            // Try Container First
            const container = this.docker.getContainer(id);
            try {
                const info = await container.inspect();
                targetContainer = container;
                const labels = info.Config?.Labels || (info as any).Labels || {};
                targetServiceId = labels['com.docker.swarm.service.id'] || null;
            } catch (e) {
                targetServiceId = id;
            }

            if (targetServiceId) {
                try {
                    const service = this.docker.getService(targetServiceId);
                    const serviceInspect: any = await service.inspect();

                    const version = serviceInspect.Version?.Index;
                    if (!version) {
                        throw new Error(`MISSING VERSION INDEX.`);
                    }

                    const spec = serviceInspect.Spec;
                    const serviceName = spec.Name;

                    switch (action) {
                        case 'delete':
                            await service.remove();
                            await this.activityLogsService.log('SWARM_ACTION', `Deleted Swarm Service ${serviceName}`, user, source);
                            break;

                        case 'stop':
                            if (spec.Mode?.Replicated) {
                                spec.Mode.Replicated.Replicas = 0;
                                await service.update({ ...spec, version: parseInt(version) });
                                await this.activityLogsService.log('SWARM_ACTION', `Stopped Service ${serviceName} (Scaled to 0)`, user, source);
                            } else {
                                throw new Error("Cannot stop global service");
                            }
                            break;

                        case 'start':
                            if (spec.Mode?.Replicated) {
                                spec.Mode.Replicated.Replicas = 1;
                                await service.update({ ...spec, version: parseInt(version) });
                                await this.activityLogsService.log('SWARM_ACTION', `Started Service ${serviceName}`, user, source);
                            }
                            break;

                        case 'restart':
                            spec.TaskTemplate.ForceUpdate = (spec.TaskTemplate.ForceUpdate || 0) + 1;
                            await service.update({ ...spec, version: parseInt(version) });
                            await this.activityLogsService.log('SWARM_ACTION', `Restarted Service ${serviceName}`, user, source);
                            break;
                    }
                    return { success: true, mode: 'swarm', service: serviceName };

                } catch (serviceError) {
                    // If critical Swarm error, do not fallback to container kill to prevent Zombie loop.
                    throw new Error(`Swarm Error: ${serviceError.message}`);
                }

            } else if (targetContainer) {
                switch (action) {
                    case 'start': await targetContainer.start(); break;
                    case 'stop': await targetContainer.stop(); break;
                    case 'restart': await targetContainer.restart(); break;
                    case 'delete': await targetContainer.remove({ force: true }); break;
                }
                await this.activityLogsService.log('CONTAINER_ACTION', `${action} container ${id}`, user, source);
                return { success: true, mode: 'container' };
            } else {
                throw new Error("Target not found");
            }

        } catch (e) {
            console.error(e);
            throw new Error(`Failed to execute ${action}: ${e.message}`);
        }
    }

    @Get('pm2') getPm2Processes() { return []; }
    @Get('pm2/:id/logs') getPm2Logs() { return { logs: "PM2 not supported" }; }
    @Post('pm2/:id/:action') pm2Action() { throw new Error("PM2 not supported"); }
}
