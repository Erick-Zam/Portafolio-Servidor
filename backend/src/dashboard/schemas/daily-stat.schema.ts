import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DailyStatDocument = DailyStat & Document;

@Schema({ timestamps: true })
export class DailyStat {
    @Prop({ required: true, unique: true })
    date: string; // Format: YYYY-MM-DD

    @Prop({ default: 0 })
    visits: number;
}

export const DailyStatSchema = SchemaFactory.createForClass(DailyStat);
