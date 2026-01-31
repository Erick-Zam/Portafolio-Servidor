import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Technology, TechnologyDocument } from './schemas/technology.schema';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';

@Injectable()
export class TechnologiesService {
    constructor(
        @InjectModel(Technology.name) private techModel: Model<TechnologyDocument>,
        private activityLogsService: ActivityLogsService
    ) { }

    async findAll(): Promise<Technology[]> {
        return this.techModel.find().exec();
    }

    async create(createTechDto: any): Promise<Technology> {
        const createdTech = new this.techModel(createTechDto);
        const saved = await createdTech.save();
        await this.activityLogsService.log('TECH_ADD', `Tecnología agregada: ${saved.name}`, 'Admin');
        return saved;
    }

    async update(id: string, updateTechDto: any): Promise<Technology | null> {
        const updated = await this.techModel.findByIdAndUpdate(id, updateTechDto, { new: true }).exec();
        if (updated) {
            await this.activityLogsService.log('TECH_UPDATE', `Tecnología actualizada: ${updated.name}`, 'Admin');
        }
        return updated;
    }

    async delete(id: string): Promise<Technology | null> {
        const deleted = await this.techModel.findByIdAndDelete(id).exec();
        if (deleted) {
            await this.activityLogsService.log('TECH_DELETE', `Tecnología eliminada: ${deleted.name}`, 'Admin');
        }
        return deleted;
    }
}
