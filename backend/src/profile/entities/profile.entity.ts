
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProfileDocument = Profile & Document;

@Schema({ timestamps: true })
export class Profile {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true, select: false }) // Password hidden by default
    password: string;

    @Prop()
    fullName: string;

    @Prop()
    bio: string;

    @Prop()
    profession: string;

    @Prop()
    profileImageUrl: string;

    @Prop()
    cvUrl: string;

    @Prop({ type: [Object], default: [] })
    experience: any[];

    @Prop({ type: [Object], default: [] })
    education: any[];

    @Prop({ type: [Object], default: [] })
    skills: any[];

    @Prop({ type: Object, default: {} })
    socialLinks: any;

    @Prop({ default: 0 })
    visits: number;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);
