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

            const result: any[] = containers.map((c: any) => {
                // Robust label access
                const labels = c.Labels || {};
                const serviceId = labels['com.docker.swarm.service.id'];
                return {
                    id: c.Id.substring(0, 12),
                    name: c.Names[0].replace(/^\//, ''),
                    status: c.Status,
                    state: c.State,
                    serviceId: serviceId
                };
            });

            for (const service of services) {
                const spec = service.Spec;
                const mode = spec.Mode;
                const replicas = mode?.Replicated?.Replicas;

                // Services with 0 replicas (Stopped)
                if (replicas === 0) {
                    const existingContainer = result.find(c => c.serviceId === service.ID);
                    if (!existingContainer) {
                        result.push({
                            id: service.ID,
                            name: spec.Name,
                            status: 'Service Paused (0 Replicas)',
                            state: 'exited',
                            serviceId: service.ID,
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
            let debugLabels = {};

            // Try Container First
            const container = this.docker.getContainer(id);
            try {
                const info = await container.inspect();
                targetContainer = container;

                // Robust Label Detection
                // Some docker versions return labels in Config, others in root
                const labels = info.Config?.Labels || (info as any).Labels || {};
                debugLabels = labels;
                targetServiceId = labels['com.docker.swarm.service.id'] || null;

                console.log(`[ContainerAction] ID: ${id} | Found Service ID: ${targetServiceId} | Labels keys: ${Object.keys(labels)}`);

            } catch (e) {
                // Not a container, maybe a Service ID passed directly
                targetServiceId = id;
            }

            // 1. SWARM MODE
            if (targetServiceId) {
                try {
                    const service = this.docker.getService(targetServiceId);
                    const serviceInspect = await service.inspect();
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
                                await this.activityLogsService.log('SWARM_ACTION', `Stopped Service ${serviceName} (Scaled to 0)`, user, source);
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
                            // Force Update
                            spec.TaskTemplate.ForceUpdate = (spec.TaskTemplate.ForceUpdate || 0) + 1;
                            await service.update({ version }, spec);
                            await this.activityLogsService.log('SWARM_ACTION', `Restarted Service ${serviceName}`, user, source);
                            break;
                    }
                    return { success: true, mode: 'swarm', service: serviceName, debug: debugLabels };

                } catch (serviceError) {
                    console.log(`[ContainerAction] Failed to act on Service ID ${targetServiceId}: ${serviceError.message}`);
                    // If assumption that ID was Service ID fails, try regular fallback if we had a valid container
                    if (targetContainer) {
                        switch (action) {
                            case 'start': await targetContainer.start(); break;
                            case 'stop': await targetContainer.stop(); break;
                            case 'restart': await targetContainer.restart(); break;
                            case 'delete': await targetContainer.remove({ force: true }); break;
                        }
                        return { success: true, mode: 'container_fallback' };
                    }
                    throw new Error(`Target ${id} not found as Container or Service.`);
                }

            }
            // 2. STANDARD CONTAINER MODE
            else if (targetContainer) {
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

    @Get('debug-swarm')
    async debugSwarm() {
        try {
            const info = await this.docker.info();
            const swarmStatus = info.Swarm;

            let services: any[] = [];
            let servicesError = null;
            try {
                services = await this.docker.listServices();
            } catch (e) {
                servicesError = e.message;
            }

            const containers = await this.docker.listContainers({ all: false, limit: 1 });
            let containerInspect: any = null;
            if (containers.length > 0) {
                const container = this.docker.getContainer(containers[0].Id);
                containerInspect = await container.inspect();
            }

            return {
                swarm: swarmStatus,
                isManager: swarmStatus?.ControlAvailable,
                servicesCount: services.length,
                servicesError,
                sampleContainer: {
                    id: containers[0]?.Id,
                    labels: containerInspect?.Config?.Labels || {},
                    rootLabels: (containerInspect as any)?.Labels || {}
                }
            };
        } catch (e) {
            return { error: e.message };
        }
    }

    @Get('pm2') getPm2Processes() { return []; }
    @Get('pm2/:id/logs') getPm2Logs() { return { logs: "PM2 not supported" }; }
    @Post('pm2/:id/:action') pm2Action() { throw new Error("PM2 not supported"); }
}
