import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TechnologiesController } from './technologies.controller';
import { TechnologiesService } from './technologies.service';
import { Technology, TechnologySchema } from './schemas/technology.schema';

@Module({
    imports: [MongooseModule.forFeature([{ name: Technology.name, schema: TechnologySchema }])],
    controllers: [TechnologiesController],
    providers: [TechnologiesService],
})
export class TechnologiesModule { }
