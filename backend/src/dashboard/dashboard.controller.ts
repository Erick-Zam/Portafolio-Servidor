import { Controller, Get, Param, UseGuards, Post, Body } from '@nestjs/common';
import * as os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import axios from 'axios';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { DashboardService } from './dashboard.service';

const execAsync = promisify(exec);

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    constructor(
        private activityLogsService: ActivityLogsService,
        private dashboardService: DashboardService
    ) { }

    private statsHistoryBuffer: any[] = [];

    @Get('stats')
    async getStats() {
        const platform = os.platform();
        let totalMem = os.totalmem();
        let freeMem = os.freemem();
        let memUsage = 0;

        // More accurate RAM for Linux (accounting for buffers/cache)
        if (platform === 'linux') {
            try {
                const { stdout } = await execAsync("free -b | grep Mem:");
                const parts = stdout.split(/\s+/);
                const total = parseInt(parts[1]);
                const available = parseInt(parts[6]); // Available is usually better than Free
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
        } else {
            try {
                const { stdout } = await execAsync('powershell "Get-PSDrive C | Select-Object Used, @{Name=\'Total\';Expression={$_.Used + $_.Free}} | ConvertTo-Json"');
                const disk = JSON.parse(stdout);
                const usedGb = (disk.Used / 1e9).toFixed(1);
                const totalGb = (disk.Total / 1e9).toFixed(1);
                const percent = Math.round((disk.Used / disk.Total) * 100);
                storageRaw = { used: usedGb + 'GB', total: totalGb + 'GB', percent };
            } catch (e) { }
        }

        const currentStat = {
            cpu: cpuUsage,
            memory: memUsage,
            disk: storageRaw.percent,
            time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };

        // Maintain small in-memory history (last 50 points)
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
                distro: platform === 'linux' ? 'Ubuntu/Debian' : 'Windows Server', // Simple approximation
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
            { time: '10:42 AM', type: 'success', message: 'Backup completed successfully' },
            { time: '09:30 AM', type: 'info', message: 'New user profile update' },
            { time: '08:15 AM', type: 'warning', message: 'High API latency detected' },
        ];
    }

    @Get('containers')
    async getContainers() {
        const portainerUrl = process.env.PORTAINER_URL;
        const portainerToken = process.env.PORTAINER_TOKEN;
        const endpointId = process.env.PORTAINER_ENDPOINT_ID || '3';

        // Try Portainer API if configured
        if (portainerUrl && portainerToken) {
            try {
                // Add ?all=1 to see stopped containers too
                const response = await axios.get(`${portainerUrl}/api/endpoints/${endpointId}/docker/containers/json?all=1`, {
                    headers: { 'X-API-Key': portainerToken }
                });

                return response.data.map(c => ({
                    id: c.Id.substring(0, 12),
                    name: c.Names[0].replace(/^\//, ''),
                    status: c.Status,
                    state: c.State // 'running' or 'exited'
                }));
            } catch (error) {
                console.error("Portainer API failed, falling back to local docker", error.message);
            }
        }

        // Fallback to local Docker CLI
        const platform = os.platform();
        if (platform !== 'linux') {
            return [
                { id: 'dev-1', name: 'Frontend (Dev Módo)', status: 'Up 2 hours', state: 'running' },
                { id: 'dev-2', name: 'Backend (Dev Módo)', status: 'Up 2 hours', state: 'running' },
                { id: 'dev-3', name: 'Database (Stopped)', status: 'Exited (0) 5 mins ago', state: 'exited' }
            ];
        }

        try {
            // Added -a to see all containers
            const { stdout } = await execAsync('docker ps -a --format "{{.ID}}|{{.Names}}|{{.Status}}|{{.State}}"');
            const lines = stdout.trim().split('\n');
            if (!lines[0]) return [];

            return lines.map(line => {
                const [id, name, status, state] = line.split('|');
                return { id, name, status, state };
            });
        } catch (e) {
            console.error("Docker command failed", e);
            return [];
        }
    }
    @Get('containers/:id/logs')
    async getContainerLogs(@Param('id') id: string) {
        // Validate ID to prevent Command Injection (only alphanumerics, underscores, dots, hyphens)
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(id)) {
            return { logs: "Invalid container ID" };
        }

        const portainerUrl = process.env.PORTAINER_URL;
        const portainerToken = process.env.PORTAINER_TOKEN;
        const endpointId = process.env.PORTAINER_ENDPOINT_ID || '3';

        if (portainerUrl && portainerToken) {
            try {
                const response = await axios.get(`${portainerUrl}/api/endpoints/${endpointId}/docker/containers/${id}/logs?stdout=1&stderr=1&tail=50&timestamps=0`, {
                    headers: { 'X-API-Key': portainerToken },
                    responseType: 'text' // Docker logs come as a stream/text usually
                });
                return { logs: response.data };
            } catch (error) {
                console.error("Portainer Logs failed", error.message);
            }
        }

        try {
            const { stdout, stderr } = await execAsync(`docker logs --tail 50 ${id}`);
            return { logs: stdout || stderr };
        } catch (e) {
            return { logs: e.message };
        }
    }

    @Post('containers/:id/:action')
    async containerAction(@Param('id') id: string, @Param('action') action: 'start' | 'stop' | 'restart' | 'delete', @Body() body: any) {
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(id)) {
            throw new Error("Invalid container ID");
        }
        const allowedActions = ['start', 'stop', 'restart', 'delete'];
        if (!allowedActions.includes(action)) {
            throw new Error("Invalid action - " + action);
        }

        const source = body?.source ? `(${body.source})` : '(API)';
        const reason = body?.reason || '';
        const user = body?.user || 'Admin';

        const portainerUrl = process.env.PORTAINER_URL;
        const portainerToken = process.env.PORTAINER_TOKEN;
        const endpointId = process.env.PORTAINER_ENDPOINT_ID || '3';

        // Map simplified actions to Docker API actions
        const actionMap = {
            'start': 'start',
            'stop': 'stop',
            'restart': 'restart',
            'delete': 'remove' // 'remove' is for API, local uses 'rm'
        };

        if (portainerUrl && portainerToken) {
            try {
                if (action === 'delete') {
                    await axios.delete(`${portainerUrl}/api/endpoints/${endpointId}/docker/containers/${id}?force=true`, {
                        headers: { 'X-API-Key': portainerToken }
                    });
                } else {
                    await axios.post(`${portainerUrl}/api/endpoints/${endpointId}/docker/containers/${id}/${actionMap[action]}`, {}, {
                        headers: { 'X-API-Key': portainerToken }
                    });
                }
                await this.activityLogsService.log('CONTAINER_ACTION', `Acción ${action} en contenedor ${id} ${reason}`, user, source);
                return { success: true };
            } catch (error) {
                console.error(`Portainer action ${action} failed`, error.message);
            }
        }

        try {
            const cmd = action === 'delete' ? `docker rm -f ${id}` : `docker ${action} ${id}`;
            await execAsync(cmd);
            await this.activityLogsService.log('CONTAINER_ACTION', `Acción ${action} en contenedor ${id} (Local) ${reason}`, user, source);
            return { success: true };
        } catch (e) {
            throw new Error(`Failed to execute ${action} on container ${id}: ${e.message}`);
        }
    }

    // --- PM2 MANAGEMENT ---
    @Get('pm2')
    async getPm2Processes() {
        try {
            const { stdout } = await execAsync('pm2 jlist');
            const processes = JSON.parse(stdout);
            return processes.map(p => ({
                id: p.pm_id,
                name: p.name,
                status: p.pm2_env.status, // online, stopped, etc
                memory: p.monit ? p.monit.memory : 0,
                cpu: p.monit ? p.monit.cpu : 0,
                uptime: p.pm2_env.pm_uptime,
                out_log: p.pm2_env.pm_out_log_path,
                err_log: p.pm2_env.pm_err_log_path,
                restarts: p.pm2_env.restart_time
            }));
        } catch (e) {
            console.error("PM2 list failed", e);
            return [];
        }
    }

    @Get('pm2/:id/logs')
    async getPm2Logs(@Param('id') id: string) {
        // PM2 IDs are integers
        if (!/^\d+$/.test(id)) {
            return { logs: "Invalid PM2 Process ID" };
        }
        try {
            // First get the log paths
            const { stdout: listStdout } = await execAsync('pm2 jlist');
            const processes = JSON.parse(listStdout);
            const proc = processes.find(p => p.pm_id == id);

            if (!proc) return { logs: "Process not found" };

            const outLogPath = proc.pm2_env.pm_out_log_path;
            const errLogPath = proc.pm2_env.pm_err_log_path;

            // Read last 50 lines of each
            let outLogs = "", errLogs = "";

            try {
                if (outLogPath) {
                    const { stdout } = await execAsync(`tail -n 50 "${outLogPath}"`);
                    outLogs = stdout;
                }
            } catch (e) { }

            try {
                if (errLogPath) {
                    const { stdout } = await execAsync(`tail -n 50 "${errLogPath}"`);
                    errLogs = stdout;
                }
            } catch (e) { }

            return {
                logs: `--- OUT LOGS ---\n${outLogs}\n\n--- ERROR LOGS ---\n${errLogs}`
            };
        } catch (e) {
            return { logs: "Failed to fetch logs: " + e.message };
        }
    }

    @Post('pm2/:id/:action')
    async pm2Action(@Param('id') id: string, @Param('action') action: 'start' | 'stop' | 'restart', @Body() body: any) {
        // PM2 IDs are integers
        if (!/^\d+$/.test(id)) {
            throw new Error("Invalid PM2 Process ID");
        }
        const allowedActions = ['start', 'stop', 'restart'];
        if (!allowedActions.includes(action)) {
            throw new Error("Invalid action - " + action);
        }

        const source = body?.source ? `(${body.source})` : '(API)';
        const reason = body?.reason || '';
        const user = body?.user || 'Admin';

        try {
            await execAsync(`pm2 ${action} ${id}`);
            await this.activityLogsService.log('PM2_ACTION', `Acción ${action} en proceso PM2 ${id} ${reason}`, user, source);
            return { success: true };
        } catch (e) {
            throw new Error(`Failed to execute ${action} on PM2 process ${id}: ${e.message}`);
        }
    }
}
