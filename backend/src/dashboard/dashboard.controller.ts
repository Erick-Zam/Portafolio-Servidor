import { Controller, Get, Param, UseGuards, Post, Body } from '@nestjs/common';
import * as os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import axios from 'axios';
import * as Docker from 'dockerode';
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
        // Initialize Docker connection via Socket
        // In the Docker container, this uses the mounted /var/run/docker.sock
        this.docker = new Docker({ socketPath: '/var/run/docker.sock' });
    }

    private statsHistoryBuffer: any[] = [];

    @Get('stats')
    async getStats() {
        const platform = os.platform();
        let totalMem = os.totalmem();
        let freeMem = os.freemem();
        let memUsage = 0;

        // More accurate RAM for Linux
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

        // CPU Usage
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

        // Storage Check
        let storageRaw = { used: '0', total: '0', percent: 0 };
        if (platform === 'linux') {
            try {
                const { stdout } = await execAsync("df -h / | tail -1 | awk '{print $3 \"|\" $2 \"|\" $5}'");
                const [used, total, percent] = stdout.trim().replace('%', '').split('|');
                storageRaw = { used, total, percent: parseInt(percent) };
            } catch (e) {
                console.error("Storage check failed", e);
            }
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
        return [
            { time: 'System', type: 'info', message: 'Monitoring service active' },
        ];
    }

    @Get('containers')
    async getContainers() {
        try {
            const containers = await this.docker.listContainers({ all: true });
            return containers.map(c => ({
                id: c.Id.substring(0, 12),
                name: c.Names[0].replace(/^\//, ''),
                status: c.Status,
                state: c.State
            }));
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
            const logsBuffer = await container.logs({
                follow: false,
                stdout: true,
                stderr: true,
                tail: 100,
                // Dockerode typings might complain about timestamps boolean vs number, usually boolean works or 0/1
                timestamps: false
            });
            // Simple buffer to string conversion (logs might contain header bytes, but text is readable)
            return { logs: logsBuffer.toString('utf8') };
        } catch (e) {
            return { logs: `Error: ${e.message}` };
        }
    }

    @Post('containers/:id/:action')
    async containerAction(@Param('id') id: string, @Param('action') action: 'start' | 'stop' | 'restart' | 'delete', @Body() body: any) {
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]+$/.test(id)) throw new Error("Invalid ID");

        try {
            const container = this.docker.getContainer(id);
            switch (action) {
                case 'start': await container.start(); break;
                case 'stop': await container.stop(); break;
                case 'restart': await container.restart(); break;
                case 'delete': await container.remove({ force: true }); break;
                default: throw new Error("Invalid action");
            }

            const source = body?.source ? `(${body.source})` : '(API)';
            await this.activityLogsService.log('CONTAINER_ACTION', `${action} container ${id}`, body?.user || 'Admin', source);

            return { success: true };
        } catch (e) {
            throw new Error(`Failed to ${action} container: ${e.message}`);
        }
    }

    // Legacy Endpoint Stubs to prevent frontend crashes if old cached versions request them
    @Get('pm2') getPm2Processes() { return []; }
    @Get('pm2/:id/logs') getPm2Logs() { return { logs: "PM2 not supported via Docker" }; }
    @Post('pm2/:id/:action') pm2Action() { throw new Error("PM2 not supported"); }
}
