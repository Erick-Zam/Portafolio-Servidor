import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { DailyStat, DailyStatSchema } from './schemas/daily-stat.schema';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';

@Global()
@Module({
    imports: [
        MongooseModule.forFeature([{ name: DailyStat.name, schema: DailyStatSchema }]),
        ActivityLogsModule
    ],
    controllers: [DashboardController],
    providers: [DashboardService],
    exports: [DashboardService]
})
export class DashboardModule { }
