import { IsString, IsNotEmpty, IsOptional, IsArray, IsNumber, IsObject } from 'class-validator';

export class CreateProjectDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    description: string;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    technologies: string[];

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    features: string[];

    @IsOptional()
    architecture: any;

    @IsOptional()
    userFlows: any[];

    @IsOptional()
    databaseSchema: any;

    @IsOptional()
    securityFeatures: string[];

    @IsOptional()
    setupInstructions: string[];

    @IsString()
    @IsOptional()
    category: string;

    @IsNumber()
    @IsOptional()
    year: number;

    @IsOptional()
    files: any;

    @IsOptional()
    hardware: any[];

    @IsOptional()
    setup: any;

    @IsOptional()
    usage: any;

    @IsOptional()
    algorithm: any;

    @IsString()
    @IsOptional()
    demoUrl?: string;

    @IsString()
    @IsOptional()
    repoUrl?: string;

    @IsString()
    @IsOptional()
    directoryStructure?: string;
}
