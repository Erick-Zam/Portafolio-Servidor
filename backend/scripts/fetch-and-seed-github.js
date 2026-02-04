const mongoose = require('mongoose');
const https = require('https');
const fs = require('fs');
const path = require('path');

// --- CONFIGURATION ---
const MONGO_URI = "mongodb://erickzam:Evimu997261@127.0.0.1:27017/portfolio?authSource=admin";
const GITHUB_USERNAME = "Erick-Zam";

// Function to read .env file manually (if needed, but simpler to rely on process.env if loaded, but here we run standalone)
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

const GITHUB_TOKEN = getEnvValue('GITHUB_TOKEN');

if (!GITHUB_TOKEN) {
    console.error("❌ Error: GITHUB_TOKEN no encontrado en .env");
    process.exit(1);
}

// --- SCHEMA DEFINITION ---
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
    repoId: Number, // GitHub Repo ID for uniqueness
    repoName: String // normalized repo name
}, { timestamps: true });

const Project = mongoose.model('Project', ProjectSchema, 'projects');

// --- HELPER FUNCTIONS ---

function fetchGitHubRepos() {
    return new Promise((resolve, reject) => {
        // Fetch all repos (limit 100 for now, can pagination if needed)
        const options = {
            hostname: 'api.github.com',
            path: '/users/Erick-Zam/repos?per_page=100&type=all', // 'type=all' gets private too if token has scope
            method: 'GET',
            headers: {
                'User-Agent': 'Node.js',
                'Authorization': `token ${GITHUB_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json'
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                if (res.statusCode !== 200) {
                    // Try the /user/repos endpoint which lists all repos the authenticated user has access to
                    console.log("Retrying with /user/repos endpoint...");
                    fetchUserRepos().then(resolve).catch(reject);
                    return;
                }
                try {
                    const repos = JSON.parse(data);
                    resolve(repos);
                } catch (e) {
                    reject(e);
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.end();
    });
}

function fetchUserRepos() {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.github.com',
            path: '/user/repos?per_page=100&affiliation=owner,collaborator',
            method: 'GET',
            headers: {
                'User-Agent': 'Node.js',
                'Authorization': `token ${GITHUB_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json'
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                if (res.statusCode !== 200) {
                    reject(new Error(`GitHub API Error: ${res.statusCode} ${data}`));
                    return;
                }
                try {
                    const repos = JSON.parse(data);
                    resolve(repos);
                } catch (e) {
                    reject(e);
                }
            });
        });
        req.on('error', (e) => reject(e));
        req.end();
    });
}

function determineCategory(repo) {
    const topics = repo.topics || [];
    const lang = repo.language || '';
    if (topics.includes('mobile') || topics.includes('react-native') || topics.includes('expo') || lang === 'Dart') return 'Mobile';
    if (topics.includes('iot') || topics.includes('arduino') || topics.includes('esp32')) return 'IoT';
    if (topics.includes('frontend') || topics.includes('react') || topics.includes('nextjs') || topics.includes('html') || topics.includes('css')) return 'Frontend';
    if (topics.includes('backend') || topics.includes('nestjs') || topics.includes('nodejs') || lang === 'PHP' || lang === 'Java') return 'Backend';
    if (topics.includes('ai') || topics.includes('machine-learning') || lang === 'Python') return 'AI/Data';
    return 'Other';
}

function loadLocalJsonDetails() {
    const dataDir = path.join('C:', 'GitHub', 'Personal', 'Old', 'projects-details');
    const details = {};

    if (fs.existsSync(dataDir)) {
        const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
        files.forEach(file => {
            try {
                const content = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf-8'));
                // Use ID or Name as key
                const key = (content.id || content.name).toLowerCase().replace(/\s+/g, '-');
                details[key] = content;
                // Also map direct name
                if (content.name) details[content.name.toLowerCase()] = content;
            } catch (err) {
                console.error(`Error reading JSON ${file}:`, err);
            }
        });
    }
    return details;
}

// --- MAIN EXECUTION ---
async function run() {
    try {
        console.log("🔄 Conectando a Mongo URI:", MONGO_URI);
        await mongoose.connect(MONGO_URI);
        console.log("✅ Conectado a MongoDB");

        // 1. CLEAR COLLECTION
        console.log("🧹 Limpiando colección de proyectos...");
        await Project.deleteMany({});
        console.log("✅ Colección limpiada.");

        // 2. FETCH GITHUB REPOS
        console.log("📡 Descargando repositorios de GitHub...");
        const repos = await fetchGitHubRepos();
        console.log(`✅ ${repos.length} repositorios encontrados.`);

        // 3. LOAD LOCAL JSONs
        const localDetails = loadLocalJsonDetails();
        console.log(`📂 Se cargaron detalles locales de: ${Object.keys(localDetails).join(', ')}`);

        let count = 0;
        for (const repo of repos) {
            // Filter out forks if desired? User said "remove duplicates by version".
            // We can perhaps filter out repos ending in '-old', '-v1', etc IF user confirms.
            // For now, let's load all unique repo IDs.

            const normalizedName = repo.name.toLowerCase();
            const normalizedNameWithSpaces = repo.name.replace(/-/g, ' ').toLowerCase();

            // Check for match in local details
            // Try explicit match, then sanitized match
            let detail = localDetails[normalizedName];
            if (!detail) {
                // specific mappings
                if (normalizedName.includes('python-iot')) detail = localDetails['python-iot'];
                if (normalizedName.includes('gps-u')) detail = localDetails['gps-u'];
                // Try matching existing keys that are contained in repo name
                if (!detail) {
                    for (const key in localDetails) {
                        if (normalizedName.includes(key) || key.includes(normalizedName)) {
                            detail = localDetails[key];
                            break;
                        }
                    }
                }
            }

            const projectData = {
                title: repo.name, // Default Title
                description: repo.description,
                githubUrl: repo.html_url,
                isPrivate: repo.private,
                technologies: [],
                category: determineCategory(repo),
                year: new Date(repo.created_at).getFullYear(),
                repoId: repo.id,
                repoName: repo.name
            };

            // Add Language
            if (repo.language) projectData.technologies.push(repo.language);

            // MERGE DETAILS
            if (detail) {
                console.log(`   ✨ Enriqueciendo "${repo.name}" con datos locales.`);
                projectData.title = detail.name || projectData.title; // Use fancier name from JSON
                projectData.description = detail.description || projectData.description;
                projectData.technologies = [...new Set([...projectData.technologies, ...(detail.technologies || [])])];
                projectData.features = detail.features || [];
                projectData.architecture = detail.architecture;
                projectData.userFlows = detail.userFlows;
                projectData.databaseSchema = detail.databaseSchema;
                projectData.securityFeatures = detail.securityFeatures;
                projectData.setupInstructions = detail.setupInstructions || (detail.setup ? detail.setup.installation : []);
                if (detail.year) projectData.year = detail.year;
                if (detail.category) projectData.category = detail.category;
                projectData.files = detail.files;
                projectData.hardware = detail.hardware;
                projectData.setup = detail.setup;
                projectData.usage = detail.usage;
                projectData.algorithm = detail.algorithm;
                if (detail.thumbnailUrl) projectData.imageUrl = detail.thumbnailUrl;
            }

            // Create Project
            await Project.create(projectData);
            count++;
        }

        console.log(`✅ ${count} proyectos importados exitosamente.`);

    } catch (err) {
        console.error("❌ Error Fatal:", err);
    } finally {
        await mongoose.disconnect();
        console.log("👋 Desconectado.");
    }
}

run();
