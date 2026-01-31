import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ActivityLog } from './schemas/activity-log.schema';

@Injectable()
export class ActivityLogsService {
    constructor(@InjectModel(ActivityLog.name) private model: Model<ActivityLog>) { }

    async log(action: string, description: string, user: string = 'Admin', details?: string) {
        try {
            await this.model.create({ action, description, user, details });
        } catch (e) {
            console.error("Failed to log activity", e);
        }
    }

    async getRecent(limit: number = 20) {
        return this.model.find().sort({ createdAt: -1 }).limit(limit).exec();
    }
}
