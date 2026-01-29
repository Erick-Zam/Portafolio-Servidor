
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ProjectsService } from '../src/projects/projects.service';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const projectsService = app.get(ProjectsService);

    const projectsDir = path.resolve(__dirname, '../../Old/projects-details');

    if (!fs.existsSync(projectsDir)) {
        console.error(`Projects directory not found: ${projectsDir}`);
        await app.close();
        return;
    }

    const files = fs.readdirSync(projectsDir).filter(file => file.endsWith('.json'));

    console.log(`Found ${files.length} JSON files in ${projectsDir}`);

    for (const file of files) {
        const filePath = path.join(projectsDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');

        if (!content.trim()) {
            console.log(`Skipping empty file: ${file}`);
            continue;
        }

        try {
            const projectData = JSON.parse(content);

            // Map fields
            // JSON: name -> Entity: title
            // JSON: description -> Entity: description
            // JSON: technologies -> Entity: technologies
            // JSON: features -> Entity: features
            // JSON: id -> used to check existence (optional)

            if (!projectData.name) {
                console.log(`Skipping ${file}: No name field`);
                continue;
            }

            const existing = await projectsService.findAll(); // This returns all, might be inefficient if many
            // Better to check by title if unique? Or simple check

            const alreadyExists = existing.find(p => p.title === projectData.name);

            if (alreadyExists) {
                console.log(`Project "${projectData.name}" already exists. Updating...`);
                await projectsService.update((alreadyExists as any)._id, {
                    description: projectData.description,
                    technologies: projectData.technologies,
                    features: projectData.features,
                    architecture: projectData.architecture,
                    userFlows: projectData.userFlows,
                    databaseSchema: projectData.databaseSchema,
                    securityFeatures: projectData.securityFeatures,
                    setupInstructions: projectData.setupInstructions,
                    category: projectData.category,
                    year: projectData.year,
                    files: projectData.files,
                    hardware: projectData.hardware,
                    setup: projectData.setup,
                    usage: projectData.usage,
                    algorithm: projectData.algorithm,
                });
            } else {
                console.log(`Creating project "${projectData.name}"...`);
                await projectsService.create({
                    title: projectData.name,
                    description: projectData.description,
                    technologies: projectData.technologies || [],
                    features: projectData.features || [],
                    architecture: projectData.architecture,
                    userFlows: projectData.userFlows,
                    databaseSchema: projectData.databaseSchema,
                    securityFeatures: projectData.securityFeatures,
                    setupInstructions: projectData.setupInstructions,
                    category: projectData.category,
                    year: projectData.year,
                    files: projectData.files,
                    hardware: projectData.hardware,
                    setup: projectData.setup,
                    usage: projectData.usage,
                    algorithm: projectData.algorithm,
                });
            }
        } catch (e) {
            console.error(`Error processing ${file}:`, e.message);
        }
    }

    console.log('Seeding completed.');
    await app.close();
}

bootstrap();
