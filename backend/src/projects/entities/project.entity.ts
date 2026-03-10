import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProjectDocument = Project & Document;

@Schema({ timestamps: true })
export class Project {
    @Prop({ required: true })
    title: string;

    @Prop()
    description: string;

    @Prop()
    imageUrl: string;

    @Prop({ type: [String], default: [] })
    gallery: string[];

    @Prop({ type: [String], default: [] })
    technologies: string[];

    @Prop({ type: [Object], default: [] })
    features: Record<string, any>[];

    @Prop({ type: Object })
    architecture: any;

    @Prop({ type: Array })
    userFlows: any[];

    @Prop({ type: Object })
    databaseSchema: any;

    @Prop({ type: [String], default: [] })
    securityFeatures: string[];

    @Prop({ type: [String], default: [] })
    setupInstructions: string[];

    @Prop()
    category: string;

    @Prop()
    year: number;

    @Prop({ type: Object })
    files: any;

    @Prop({ type: Object })
    hardware: any;

    @Prop({ type: Object })
    setup: any;

    @Prop({ type: Object })
    usage: any;

    @Prop({ type: Object })
    algorithm: any;

    @Prop()
    demoUrl: string;

    @Prop()
    repoUrl: string;

    @Prop()
    directoryStructure: string;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
