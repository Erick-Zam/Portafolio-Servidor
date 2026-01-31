import { Controller, Get, Query } from '@nestjs/common';
import { ActivityLogsService } from './activity-logs.service';

@Controller('activity-logs')
export class ActivityLogsController {
    constructor(private service: ActivityLogsService) { }

    @Get()
    getRecent(@Query('limit') limit: string) {
        return this.service.getRecent(parseInt(limit) || 20);
    }
}
