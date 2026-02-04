const https = require('https');
const fs = require('fs');
const path = require('path');

// --- CONFIGURATION ---
const GITHUB_USERNAME = "Erick-Zam";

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

const GITHUB_TOKEN = getEnvValue('GITHUB_TOKEN');

if (!GITHUB_TOKEN) {
    console.error("❌ Error: GITHUB_TOKEN no encontrado en backend/.env");
    console.error("Asegúrate de que el archivo .env tenga la línea: GITHUB_TOKEN=ghp_...");
    process.exit(1);
}

// --- HELPER FUNCTIONS ---

function fetchGitHubRepos() {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.github.com',
            path: '/user/repos?per_page=100&affiliation=owner,collaborator&sort=updated',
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
                    reject(new Error(`GitHub API Error: ${res.statusCode} ${res.statusMessage}`));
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

    // Manual overrides based on common keywords in name/desc
    const text = (repo.name + " " + (repo.description || "")).toLowerCase();

    if (text.includes('mobile') || text.includes('react native') || text.includes('expo') || text.includes('android') || text.includes('ios')) return 'Mobile';
    if (text.includes('iot') || text.includes('arduino') || text.includes('esp32') || text.includes('raspberry')) return 'IoT';
    if (text.includes('frontend') || text.includes('react') || text.includes('nextjs') || text.includes('css') || text.includes('html')) return 'Frontend';
    if (text.includes('backend') || text.includes('nest') || text.includes('api') || text.includes('server')) return 'Backend';
    if (text.includes('data') || text.includes('analysis') || text.includes('python')) return 'AI/Data';

    // Language based fallback
    if (lang === 'Dart' || lang === 'Swift' || lang === 'Kotlin') return 'Mobile';
    if (lang === 'C++' || lang === 'C') return 'IoT'; // Often IoT
    if (lang === 'Python') return 'AI/Data';
    if (lang === 'TypeScript' || lang === 'JavaScript') return 'Web App';
    if (lang === 'PHP' || lang === 'Java' || lang === 'Go') return 'Backend';

    return 'Other';
}

function loadLocalJsonDetails() {
    // Correct logic to find the 'Old' directory relative to 'backend/scripts'
    // backend/scripts -> backend -> Personal -> Old
    const dataDir = path.join(__dirname, '..', '..', 'Old', 'projects-details');
    const details = {};

    if (fs.existsSync(dataDir)) {
        console.log(`📂 Leyendo detalles locales desde: ${dataDir}`);
        const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
        files.forEach(file => {
            try {
                const content = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf-8'));
                // Normalize keys
                if (content.id) details[content.id.toLowerCase()] = content;
                if (content.name) details[content.name.toLowerCase()] = content;
                // Also file name without extension
                const filename = file.replace('.json', '').toLowerCase();
                details[filename] = content;
            } catch (err) {
                console.error(`⚠️ Error leyendo JSON ${file}:`, err.message);
            }
        });
    } else {
        console.warn(`⚠️ No se encontró el directorio de detalles antiguos: ${dataDir}`);
    }
    return details;
}

// --- MAIN EXECUTION ---
async function run() {
    try {
        console.log("🚀 Iniciando generación de datos de proyectos...");

        // 1. Fetch GitHub Repos
        console.log("📡 Conectando a GitHub...");
        const repos = await fetchGitHubRepos();
        console.log(`✅ ${repos.length} repositorios encontrados en GitHub.`);

        // 2. Load Local Details
        const localDetails = loadLocalJsonDetails();

        // 3. Merge Data
        const FinalProjects = [];

        // Remove duplicates by name (case insensitive)
        const seenNames = new Set();

        for (const repo of repos) {
            const normalizedName = repo.name.toLowerCase();
            if (seenNames.has(normalizedName)) continue;
            seenNames.add(normalizedName);

            // Find local detail match
            // Strategy: Exact name match, or if repo name contains local key, or local key contains repo name
            let detail = localDetails[normalizedName];

            if (!detail) {
                // Fuzzy search
                const bestMatch = Object.keys(localDetails).find(key =>
                    normalizedName.includes(key) || key.includes(normalizedName)
                );
                if (bestMatch) detail = localDetails[bestMatch];
            }

            const project = {
                title: detail?.name || repo.name, // Prefer detailed name
                description: detail?.description || repo.description || "Sin descripción disponible.",
                githubUrl: repo.html_url,
                isPrivate: repo.private,
                technologies: [],
                category: determineCategory(repo),
                year: new Date(repo.created_at).getFullYear(),
                repoId: repo.id,
                repoName: repo.name,

                // Rich details from local JSON
                features: detail?.features || [],
                architecture: detail?.architecture || {},
                userFlows: detail?.userFlows || [],
                databaseSchema: detail?.databaseSchema || {},
                securityFeatures: detail?.securityFeatures || [],
                setupInstructions: detail?.setupInstructions || (detail?.setup?.installation) || [],

                files: detail?.files || {},
                hardware: detail?.hardware || [],
                setup: detail?.setup || {},
                usage: detail?.usage || {},
                algorithm: detail?.algorithm || {},

                // Image
                imageUrl: detail?.imageUrl || detail?.thumbnailUrl || null
            };

            // Merge technologies
            const techSet = new Set(detail?.technologies || []);
            if (repo.language) techSet.add(repo.language);
            project.technologies = Array.from(techSet);

            // Override category if detailed
            if (detail?.category) project.category = detail.category;
            // Override year if detailed
            if (detail?.year) project.year = detail.year;

            FinalProjects.push(project);
        }

        // 4. Save to File
        const outputPath = path.join(__dirname, '..', 'setup', 'projects-dump.json');

        // Ensure setup dir exists
        if (!fs.existsSync(path.dirname(outputPath))) {
            fs.mkdirSync(path.dirname(outputPath), { recursive: true });
        }

        fs.writeFileSync(outputPath, JSON.stringify(FinalProjects, null, 2));
        console.log(`\n💾 Archivo generado exitosamente: ${outputPath}`);
        console.log(`   Contiene ${FinalProjects.length} proyectos.`);

    } catch (err) {
        console.error("❌ Error:", err);
    }
}

run();
