import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DailyStat, DailyStatDocument } from './schemas/daily-stat.schema';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(DailyStat.name) private dailyStatModel: Model<DailyStatDocument>
    ) { }

    async incrementDailyVisit() {
        const today = new Date().toISOString().split('T')[0];
        return this.dailyStatModel.findOneAndUpdate(
            { date: today },
            { $inc: { visits: 1 } },
            { upsert: true, new: true }
        );
    }

    async getLast7Days() {
        // Get last 7 days stats. 
        // Note: we might need to fill in missing days with 0 if we want a complete chart, 
        // but for now let's just return what we have sorted.
        const stats = await this.dailyStatModel.find().sort({ date: -1 }).limit(7).exec();
        return stats.reverse();
    }
}
