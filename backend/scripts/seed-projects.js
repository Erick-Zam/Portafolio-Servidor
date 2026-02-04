const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// --- FUNCTION TO READ ENV ---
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

const MONGO_URI = getEnvValue('MONGO_URI') || "mongodb://127.0.0.1:27017/portfolio";

// --- SCHEMA ---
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
    algorithm: Object,
    githubUrl: String,
    isPrivate: Boolean,
    repoId: Number,
    repoName: String
}, { timestamps: true });

const Project = mongoose.model('Project', ProjectSchema, 'projects');

async function seed() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(MONGO_URI);
        console.log("Connected.");

        const dumpPath = path.join(__dirname, '..', 'setup', 'projects-dump.json');

        if (!fs.existsSync(dumpPath)) {
            console.error(`Dump file not found: ${dumpPath}`);
            console.error("Please ensure the project dump JSON is generated/uploaded.");
            process.exit(1);
        }

        const projects = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));
        console.log(`Loaded ${projects.length} projects from dump file.`);

        console.log("Cleaning 'projects' collection...");
        await Project.deleteMany({});

        console.log("Inserting projects...");
        await Project.insertMany(projects);

        console.log("✅ Database seeded successfully.");

    } catch (error) {
        console.error("Error seeding:", error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
