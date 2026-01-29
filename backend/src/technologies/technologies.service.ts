import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Technology, TechnologyDocument } from './schemas/technology.schema';

@Injectable()
export class TechnologiesService {
    constructor(@InjectModel(Technology.name) private techModel: Model<TechnologyDocument>) { }

    async findAll(): Promise<Technology[]> {
        return this.techModel.find().exec();
    }

    async create(createTechDto: any): Promise<Technology> {
        const createdTech = new this.techModel(createTechDto);
        return createdTech.save();
    }

    async update(id: string, updateTechDto: any): Promise<Technology | null> {
        return this.techModel.findByIdAndUpdate(id, updateTechDto, { new: true }).exec();
    }

    async delete(id: string): Promise<Technology | null> {
        return this.techModel.findByIdAndDelete(id).exec();
    }
}
