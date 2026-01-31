import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ActivityLog extends Document {
    @Prop({ required: true })
    action: string;

    @Prop({ required: true })
    description: string;

    @Prop()
    details: string;

    @Prop({ default: 'Admin' })
    user: string;
}

export const ActivityLogSchema = SchemaFactory.createForClass(ActivityLog);
