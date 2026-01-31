import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ActivityLogsService } from './activity-logs.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('activity-logs')
@UseGuards(JwtAuthGuard)
export class ActivityLogsController {
    constructor(private service: ActivityLogsService) { }

    @Get()
    getRecent(@Query('limit') limit: string) {
        return this.service.getRecent(parseInt(limit) || 20);
    }
}
