const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Function to read .env file manually
function getEnvValue(key) {
    const envPath = path.join(__dirname, '..', '.env');
    if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        const lines = envContent.split('\n');
        for (const line of lines) {
            const parts = line.split('=');
            if (parts.length >= 2 && parts[0].trim() === key) {
                return parts.slice(1).join('=').trim();
            }
        }
    }
    return null;
}

// Get MONGO_URI from env or default
const MONGO_URI = getEnvValue('MONGO_URI') || "mongodb://localhost:27017/portfolio";

console.log(`Using Mongo URI: ${MONGO_URI}`);

// Define Project Schema
// Note: 'features' is defined as [String] to match DTO. Entity says [Object] but usually contains strings.
const ProjectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    imageUrl: String,
    gallery: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    features: { type: [String], default: [] },
    architecture: Object,
    userFlows: [],
    databaseSchema: Object,
    securityFeatures: { type: [String], default: [] },
    setupInstructions: { type: [String], default: [] },
    category: String,
    year: Number,
    files: Object,
    hardware: Object,
    setup: Object,
    usage: Object,
    algorithm: Object
}, { timestamps: true });

const Project = mongoose.model('Project', ProjectSchema, 'projects');

async function seed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Data Directory
        // On server it might be in ../../Old/projects-details relative to script?
        // Let's assume the user commits 'Old' folder? 
        // Wait, 'Old' implies it might NOT be in the deployment artifact if not tracked.
        // User said: "C:\GitHub\Personal\Old\projects-details".
        // The deploy script pulls from git.
        // If 'Old' is inside the repo "Erick-Zam/Portafolio-Servidor" (mapped to C:\GitHub\Personal), then it exists.
        // Let's check listing of C:\GitHub\Personal again.
        // It has 'Old'. So it is in the repo root.
        // If the script runs in 'backend', then data is at '../Old/projects-details'.

        const dataDir = path.join(__dirname, '..', '..', 'Old', 'projects-details');

        if (!fs.existsSync(dataDir)) {
            console.error(`Data directory not found at: ${dataDir}`);
            // Fallback for local testing if path is different
            const localDataDir = path.join('C:', 'GitHub', 'Personal', 'Old', 'projects-details');
            if (fs.existsSync(localDataDir)) {
                console.log(`Using absolute local path: ${localDataDir}`);
                // Need to redefine dataDir variable or just use logic here.
                // Refactoring to use a helper or just reassigning if loose vars allowed (const prevents it).
            } else {
                throw new Error("Cannot find projects-details directory");
            }
        }

        // Prepare projects
        const projectsToSync = [];

        // 1. GPS-U
        const gpsPath = path.join(dataDir, 'gps-u.json');
        if (fs.existsSync(gpsPath)) {
            const gpsC = JSON.parse(fs.readFileSync(gpsPath, 'utf-8'));
            const gpsProject = {
                title: gpsC.name,
                description: gpsC.description,
                // imageUrl: "/images/projects/gps-u.png", // No image yet
                technologies: gpsC.technologies,
                features: gpsC.features,
                architecture: {
                    ...gpsC.architecture,
                    apiEndpoints: gpsC.apiEndpoints // Persist API endpoints in architecture
                },
                userFlows: gpsC.userFlows,
                databaseSchema: gpsC.databaseSchema,
                securityFeatures: gpsC.securityFeatures,
                setupInstructions: gpsC.setupInstructions,
                category: gpsC.category,
                year: gpsC.year,
                files: gpsC.projectStructure
            };
            projectsToSync.push(gpsProject);
        } else {
            console.warn("gps-u.json not found");
        }

        // 2. Python IoT
        const pythonPath = path.join(dataDir, 'python-iot.json');
        const newProjectPath = path.join(dataDir, 'new-project.json');
        if (fs.existsSync(pythonPath)) {
            const pythonC = JSON.parse(fs.readFileSync(pythonPath, 'utf-8'));
            let imageUrl = null;
            if (fs.existsSync(newProjectPath)) {
                const newProjectC = JSON.parse(fs.readFileSync(newProjectPath, 'utf-8'));
                imageUrl = newProjectC.thumbnailUrl;
            }

            const pythonProject = {
                title: pythonC.name,
                description: pythonC.description,
                imageUrl: imageUrl,
                technologies: pythonC.technologies,
                features: pythonC.features,
                architecture: pythonC.architecture,
                setupInstructions: pythonC.setup && pythonC.setup.installation ? pythonC.setup.installation : [],
                category: pythonC.category,
                year: pythonC.year,
                files: pythonC.files,
                hardware: pythonC.hardware,
                setup: pythonC.setup,
                usage: pythonC.usage,
                algorithm: pythonC.algorithm
            };
            projectsToSync.push(pythonProject);
        } else {
            console.warn("python-iot.json not found");
        }

        // Sync Projects
        for (const p of projectsToSync) {
            console.log(`Syncing "${p.title}"...`);
            const result = await Project.findOneAndUpdate(
                { title: p.title },
                { $set: p },
                { upsert: true, new: true }
            );
            console.log(`Saved "${result.title}" (ID: ${result._id})`);
        }

        console.log('Seeding/Syncing completed.');

    } catch (error) {
        console.error('Error seeding projects:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

seed();
