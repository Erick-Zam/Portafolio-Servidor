const fs = require('fs');
const path = require('path');

const dumpPath = path.join(__dirname, '..', 'setup', 'projects-dump.json');

if (!fs.existsSync(dumpPath)) {
    console.error("Projects dump not found!");
    process.exit(1);
}

const projects = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));

// DICCIONARIO DE ENRIQUECIMIENTO
// Mapea parte del nombre (lowercase) o el título exacto a metadatos ricos.
const enrichmentData = {
    "portafolio-servidor": {
        description: "Plataforma personal Fullstack desarrollada con una arquitectura moderna. El backend en NestJS gestiona una base de datos MongoDB para dinámica de proyectos, métricas y autenticación JWT. El frontend en Next.js ofrece una experiencia de usuario fluida con animaciones y diseño responsivo. Incluye integración con Docker y PM2 para despliegue continuo.",
        features: ["Dashboard Administrativo", "Monitoreo de Servidor en Tiempo Real", "Gestión de Contenido (CMS) para Proyectos", "Autenticación Segura", "Integración con API de GitHub"],
        technologies: ["TypeScript", "NestJS", "Next.js", "MongoDB", "Docker", "PM2", "Socket.io"],
        category: "Web App"
    },
    "traductor-ch-es-en": {
        description: "Herramienta de software desarrollada en Python para la traducción automatizada y asistida entre Chino, Español e Inglés. Diseñada para facilitar la comprensión de documentos técnicos o subtítulos.",
        features: ["Traducción de archivos de texto", "Interfaz de línea de comandos", "Soporte para múltiples dialectos chinos", "Exportación a formatos estándar"],
        technologies: ["Python", "Google Translate API", "Pandas"],
        category: "AI/Data"
    },
    "biotea": {
        description: "Sistema IoT integral para el monitoreo ambiental en cultivos de té biológico. Utiliza microcontroladores ESP32 para recolectar datos de humedad, temperatura y luz, transmitiéndolos a una plataforma central para su análisis.",
        features: ["Monitoreo en tiempo real", "Alertas automáticas de condiciones adversas", "Histórico de datos ambientales", "Dashboard de visualización"],
        technologies: ["IoT", "ESP32", "C++", "MQTT", "TypeScript"],
        category: "IoT"
    },
    "diabetesia": {
        description: "Modelo de Inteligencia Artificial diseñado para predecir la probabilidad de diabetes en pacientes basándose en indicadores clínicos como glucosa, IMC y edad. Entrenado con datasets médicos estándar para alta precisión.",
        features: ["Predicción en tiempo real via API", "Análisis de factores de riesgo", "Interfaz web para ingreso de datos médicos"],
        technologies: ["Python", "Scikit-Learn", "FastAPI", "Pandas", "TypeScript"],
        category: "AI/Data"
    },
    "travel-chatbot": {
        description: "Chatbot inteligente enfocado en el sector turístico. Capaz de recomendar destinos, hoteles y actividades basándose en las preferencias del usuario mediante procesamiento de lenguaje natural.",
        features: ["Conversación fluida y contextual", "Recomendaciones personalizadas", "Integración con APIs de turismo", "Soporte multi-idioma"],
        technologies: ["JavaScript", "Node.js", "NLP", "Dialogflow"],
        category: "Web App"
    },
    "tj-irrigations": {
        description: "Sistema de gestión de riego inteligente para optimización del uso del agua en agricultura. Controla válvulas y bombas basándose en lecturas de sensores de humedad del suelo.",
        features: ["Programación de horarios de riego", "Control manual y automático", "Lectura de sensores de humedad", "Reportes de consumo de agua"],
        technologies: ["TypeScript", "IoT", "React", "Node.js"],
        category: "IoT"
    },
    "tj-ble": {
        description: "Aplicación móvil para comunicación Bluetooth Low Energy (BLE) con dispositivos IoT de campo. Permite configuración y diagnóstico in-situ sin necesidad de conexión a internet.",
        features: ["Escaneo de dispositivos BLE", "Lectura y escritura de características", "Gráficos de datos en tiempo real", "Configuración de parámetros de hardware"],
        technologies: ["JavaScript", "React Native", "BLE"],
        category: "Mobile"
    },
    "tj-tesis": {
        description: "Proyecto de tesis enfocado en soluciones tecnológicas para el sector agrícola. Integra desarrollo web y hardware para resolver problemas específicos de gestión de cultivos.",
        technologies: ["JavaScript", "PHP", "MySQL", "Arduino"],
        category: "Web App"
    },
    "stack-navigations": {
        description: "Proyecto educativo y plantilla base que demuestra la implementación correcta de navegación por 'Stack' en aplicaciones móviles con Expo y React Native.",
        features: ["Ejemplos de navegación anidada", "Manejo de parámetros entre pantallas", "Personalización de headers", "Transiciones fluidas"],
        technologies: ["JavaScript", "React Native", "Expo", "React Navigation"],
        category: "Mobile"
    },
    "ug-proyect": {
        description: "Plataforma académica desarrollada para la Universidad de Guayaquil (UG). Facilita la gestión de recursos estudiantiles y seguimiento de proyectos.",
        technologies: ["JavaScript", "PHP", "MySQL", "Bootstrap"],
        category: "Web App"
    },
    "proyecto-rivalesa": {
        description: "Sistema de gestión interna para la empresa Rivalesa. Incluye módulos de inventario, facturación y control de personal.",
        technologies: ["JavaScript", "Node.js", "React", "PostgreSQL"],
        category: "Web App"
    },
    "web-predic": {
        description: "Interfaz web para visualizar predicciones de modelos de Machine Learning. Permite a los usuarios interactuar con modelos de datos complejos de forma sencilla.",
        technologies: ["Jupyter Notebook", "Python", "Streamlit"],
        category: "AI/Data"
    },
    "miku-miku-miiiiii": {
        description: "Proyecto experimental de frontend con animaciones y diseño creativo.",
        technologies: ["JavaScript", "CSS", "HTML"],
        category: "Web App"
    }
};

let updatedCount = 0;

projects.forEach(p => {
    // Normalizar titulo para busqueda
    const key = p.title.toLowerCase();

    // Buscar coincidencia exacta o parcial
    let rich = enrichmentData[key];

    // Si no hay match exacto, buscar si alguna key del enrichment está contenida en el titulo
    if (!rich) {
        const foundKey = Object.keys(enrichmentData).find(k => key.includes(k));
        if (foundKey) rich = enrichmentData[foundKey];
    }

    if (rich) {
        console.log(`✨ Enriqueciendo: ${p.title}`);

        // Solo actualizar si la descripción actual es pobre o es la default
        if (p.description === "Sin descripción disponible." || !p.description || rich.description.length > p.description.length) {
            p.description = rich.description;
        }

        // Merge de tecnologias (sin duplicados)
        if (rich.technologies) {
            const currentTechs = new Set(p.technologies || []);
            rich.technologies.forEach(t => currentTechs.add(t));
            p.technologies = Array.from(currentTechs);
        }

        // Merge de features
        if (rich.features && (!p.features || p.features.length === 0)) {
            p.features = rich.features;
        }

        // Categoria y Año
        if (rich.category) p.category = rich.category;

        updatedCount++;
    } else {
        // Fallback genérico para los que no tienen descripción
        if (p.description === "Sin descripción disponible.") {
            if (p.technologies.includes("PHP")) {
                p.description = "Aplicación backend desarrollada en PHP, enfocada en la gestión de datos y servicios API.";
                p.category = "Backend";
            } else if (p.technologies.includes("JavaScript") || p.technologies.includes("TypeScript")) {
                p.description = "Proyecto de desarrollo web moderno utilizando ecosistema JavaScript.";
            } else if (p.technologies.includes("Python") || p.technologies.includes("Jupyter Notebook")) {
                p.description = "Scripting y análisis de datos utilizando Python.";
                p.category = "AI/Data";
            }
        }
    }
});

fs.writeFileSync(dumpPath, JSON.stringify(projects, null, 2));
console.log(`✅ ${updatedCount} proyectos enriquecidos manualmente.`);
console.log(`💾 Guardado en: ${dumpPath}`);
