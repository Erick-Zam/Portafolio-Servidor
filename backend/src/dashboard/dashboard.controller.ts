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
            // 1. Get Live Containers
            const containers = await this.docker.listContainers({ all: true });

            // 2. Get Swarm Services
            let services = [];
            try {
                services = await this.docker.listServices();
            } catch (e) {
                // Swarm might not be active, ignore
            }

            const result = containers.map(c => {
                // Try to find if this container belongs to a service
                const serviceId = c.Labels?.['com.docker.swarm.service.id'];
                // Hide old exited containers if they belong to a service that is currently running elsewhere?
                // For now, simple list.
                return {
                    id: c.Id.substring(0, 12),
                    name: c.Names[0].replace(/^\//, ''),
                    status: c.Status,
                    state: c.State,
                    serviceId: serviceId
                };
            });

            // 3. Find "Stopped" Services (0 Replicas) that have NO containers
            // We serve them as "Virtual Containers" so they appear in the UI as Stopped
            for (const service of services) {
                const spec = service.Spec;
                const mode = spec.Mode;
                const replicas = mode?.Replicated?.Replicas;

                // Only care about Replicated services with 0 replicas
                if (replicas === 0) {
                    // Check if we already have a container for this service in the list?
                    // Usually if replicas=0, there are no containers.
                    const existingContainer = result.find(c => c.serviceId === service.ID);

                    if (!existingContainer) {
                        result.push({
                            id: service.ID, // Use Service ID as the ID for actions
                            name: spec.Name,
                            status: 'Service Paused (0 Replicas)',
                            state: 'exited', // Will appear red/stopped in UI
                            serviceId: service.ID,
                            isService: true // Internal flag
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
            // Try as Container
            const container = this.docker.getContainer(id);
            // Check if exists really, otherwise it might throw on logs()
            try {
                await container.inspect();
                const logsBuffer = await container.logs({ follow: false, stdout: true, stderr: true, tail: 100, timestamps: false });
                return { logs: logsBuffer.toString('utf8') };
            } catch (e) {
                // If container not found, maybe it's a Stopped Service (ID = ServiceID)
                // Services don't support simple 'docker logs service_id' easily remotely without tasks.
                // If it's stopped, there are no logs to show usually (or we'd need to fetch archived tasks).
                // For simplicity:
                return { logs: "Service is stopped. No live logs available." };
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
            // Strategy: 
            // 1. Try to find a Container with this ID.
            // 2. If valid Container -> Check if Swarm Managed -> Act on Service
            // 3. If NO Container -> Try to find Service with this ID -> Act on Service

            let targetServiceId = null;
            let targetContainer = null;

            // Try Container First
            const container = this.docker.getContainer(id);
            try {
                const info = await container.inspect();
                targetContainer = container;
                // It is a container, is it swarm managed?
                targetServiceId = info.Config?.Labels?.['com.docker.swarm.service.id'];
            } catch (e) {
                // Not a container (maybe it's a Service ID from our "Virtual Container" list)
                targetServiceId = id; // Assume ID passed IS the Service ID
            }

            if (targetServiceId) {
                // --- SWARM ACTION ---
                try {
                    const service = this.docker.getService(targetServiceId);
                    const serviceInspect = await service.inspect(); // Verify it exists
                    const version = parseInt(serviceInspect.Version.Index);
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
                                await service.update({ version }, spec);
                                await this.activityLogsService.log('SWARM_ACTION', `Stopped Service ${serviceName}`, user, source);
                            } else {
                                throw new Error("Cannot stop global service");
                            }
                            break;

                        case 'start':
                            if (spec.Mode?.Replicated) {
                                spec.Mode.Replicated.Replicas = 1;
                                await service.update({ version }, spec);
                                await this.activityLogsService.log('SWARM_ACTION', `Started Service ${serviceName}`, user, source);
                            }
                            break;

                        case 'restart':
                            spec.TaskTemplate.ForceUpdate = (spec.TaskTemplate.ForceUpdate || 0) + 1;
                            await service.update({ version }, spec);
                            await this.activityLogsService.log('SWARM_ACTION', `Restarted Service ${serviceName}`, user, source);
                            break;
                    }
                    return { success: true, mode: 'swarm' };

                } catch (serviceError) {
                    // If assumption that ID was Service ID fails
                    throw new Error(`Target ${id} not found as Container or Service.`);
                }

            } else if (targetContainer) {
                // --- STANDARD CONTAINER ACTION ---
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
