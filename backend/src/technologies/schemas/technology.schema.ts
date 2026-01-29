import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TechnologyDocument = Technology & Document;

@Schema()
export class Technology {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    category: string; // 'Frontend', 'Backend', 'Database', 'DevOps', 'IoT'

    @Prop()
    icon: string; // Identifier for the icon mapper in frontend
}

export const TechnologySchema = SchemaFactory.createForClass(Technology);
