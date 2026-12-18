export const PROFILE = {
  name: "Erick Villón Muñiz",
  shortName: "Erick Villon",
  role: "Full Stack Developer · Ingeniero en Ciencias de la Computación",
  tagline: "Desarrollo aplicaciones web y móviles, APIs escalables, infraestructura Linux/Docker y sistemas IoT con enfoque práctico y código limpio.",
  status: "Disponible para proyectos",
  yearsExp: "3+",
  email: "erick997261@gmail.com",
  altEmail: "admin@erickvillon.dev",
  location: "Guayaquil, Ecuador",
  cvUrl: "./assets/Erick-Villon-CV.pdf",
  profileImage: "./assets/profile.png",
  social: {
    github: "https://github.com/Erick-Zam",
    linkedin: "https://linkedin.com/in/erickvillon",
    website: "https://erickvillon.dev"
  },
  stats: [
    { value: "3+", label: "Años de experiencia" },
    { value: "13+", label: "Proyectos destacados" },
    { value: "30+", label: "Tecnologías" }
  ]
};

export const EXPERIENCE = [
  {
    period: "Experiencia Profesional",
    role: "Full Stack Developer",
    organization: "Hiberus — Guayaquil",
    summary: "Desarrollo Full Stack de aplicaciones web, servicios backend e integraciones escalables trabajando con tecnologías modernas y buenas prácticas de ingeniería."
  },
  {
    period: "Desarrollo Móvil & Empresarial",
    role: "Desarrollador de Software Móvil",
    organization: "Rivales S.A.S. — Guayaquil",
    summary: "Diseño y desarrollo de software móvil corporativo a medida para optimizar procesos operativos, gestión interna y control en campo."
  },
  {
    period: "2024",
    role: "Asistente de Análisis",
    organization: "Empresa de Asesoramiento Agrícola",
    summary: "Gestión y análisis de datos de estaciones meteorológicas marca Davis, además de mantenimiento técnico y monitoreo operativo."
  },
  {
    period: "2022",
    role: "Web Developer (Prácticas)",
    organization: "Universidad Agraria del Ecuador",
    summary: "Desarrollo de una aplicación web para gestionar y presentar información de investigadores universitarios ante la comunidad académica."
  }
];

export const EDUCATION = [
  {
    period: "2025",
    title: "Ingeniería en Ciencias de la Computación",
    institution: "Universidad Agraria del Ecuador",
    note: "Desarrollo Full Stack, aplicaciones móviles, redes, sistemas IoT e infraestructura."
  },
  {
    period: "2022",
    title: "Certificación: Computer Forensics Security",
    institution: "Universidad Agraria del Ecuador",
    note: "Seguridad informática y análisis forense digital."
  },
  {
    period: "2021",
    title: "Certificación: GNU/Linux Administration",
    institution: "Universidad Agraria del Ecuador",
    note: "Administración de servidores Linux, servicios y redes."
  }
];

export const SKILL_CATEGORIES = [
  {
    id: "Frontend",
    label: "Frontend",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Vite"]
  },
  {
    id: "Mobile",
    label: "Móvil",
    items: ["React Native", "Expo", "Android Studio", "BLE"]
  },
  {
    id: "Backend",
    label: "Backend",
    items: ["Node.js", "NestJS", "Python", "PHP", "Go"]
  },
  {
    id: "Data",
    label: "Bases de Datos",
    items: ["MongoDB", "PostgreSQL", "MySQL", "Redis", "SQLite"]
  },
  {
    id: "DevOps",
    label: "DevOps & Servidores",
    items: ["Docker", "Nginx", "Linux", "GitHub Actions", "Traefik", "Portainer", "Dokploy", "PM2", "Netdata"]
  },
  {
    id: "IoT",
    label: "IoT & Hardware",
    items: ["ESP32", "Arduino", "MQTT"]
  }
];

export const PROJECTS = [
  {
    id: "proyecto-rivalesa",
    title: "Software Móvil y Gestión — Rivales S.A.S.",
    category: "Mobile",
    year: 2026,
    featured: true,
    description: "Software móvil y sistema de gestión empresarial desarrollado para Rivales S.A.S. en Guayaquil, integrando operación móvil, inventario, facturación y control de personal.",
    technologies: ["React Native", "Expo", "Node.js", "React", "PostgreSQL", "JavaScript"],
    features: [
      "Aplicación móvil operativa para procesos internos de la empresa",
      "Control de inventario y movimientos en tiempo real",
      "Módulo de facturación y reportes administrativos",
      "Gestión de personal y roles internos"
    ],
    githubUrl: "https://github.com/Erick-Zam/Proyecto-Rivalesa",
    isPrivate: true
  },
  {
    id: "portafolio-servidor",
    title: "Portafolio-Servidor",
    category: "Web App",
    year: 2026,
    featured: true,
    description: "Plataforma personal Full Stack con arquitectura moderna: backend en NestJS sobre MongoDB, frontend en Next.js y app móvil administrativa en Expo con despliegue en Docker.",
    technologies: ["TypeScript", "NestJS", "Next.js", "MongoDB", "Docker", "PM2", "Socket.io"],
    features: [
      "Dashboard administrativo y gestión de contenido (CMS)",
      "Monitoreo de recursos y contenedores Docker",
      "Autenticación JWT y validación estricta de datos",
      "Integración con API de GitHub y despliegue continuo"
    ],
    githubUrl: "https://github.com/Erick-Zam/Portafolio-Servidor",
    isPrivate: true
  },
  {
    id: "gps-u",
    title: "GPS-U — Seguimiento en Tiempo Real",
    category: "Mobile",
    year: 2025,
    featured: true,
    description: "Aplicación móvil universitaria para rastreo GPS en tiempo real de transporte estudiantil y activos en campus. Construida con React Native, Expo y TypeScript conectada a una API REST sobre MySQL.",
    technologies: ["React Native", "Expo", "TypeScript", "Expo Router", "React Native Maps", "MySQL"],
    features: [
      "Seguimiento GPS en tiempo real sobre mapas interactivos",
      "Administración de múltiples dispositivos y alertas de ubicación",
      "Autenticación segura con Expo SecureStore",
      "Historial de ubicaciones y notificaciones"
    ],
    architecture: [
      { title: "Frontend Móvil", detail: "React Native + Expo Router, Context API, react-native-maps y expo-location." },
      { title: "Backend API", detail: "API REST en PHP con autenticación por token y endpoints de coordenadas GPS." },
      { title: "Base de Datos", detail: "MySQL con entidades normalizadas de Usuarios, Dispositivos y Notificaciones." }
    ],
    githubUrl: "https://github.com/Erick-Zam/Gps-U",
    isPrivate: true
  },
  {
    id: "domotica-gestual",
    title: "Sistema Domótico con Reconocimiento Gestual",
    category: "IoT",
    year: 2024,
    featured: true,
    description: "Sistema de domótica basado en visión por computadora que detecta gestos de mano vía cámara web y envía comandos HTTP a un microcontrolador ESP32 para accionar luces, puertas y ventiladores.",
    technologies: ["Python", "OpenCV", "MediaPipe", "ESP32", "Relés", "HTTP", "Computer Vision"],
    features: [
      "Reconocimiento de gestos de mano en tiempo real con MediaPipe",
      "Control inalámbrico de relés vía ESP32 sobre HTTP",
      "Interfaz visual con estado instantáneo de dispositivos",
      "Panel alternativo manual en Tkinter y vista web ligera"
    ],
    architecture: [
      { title: "Visión por Computadora", detail: "Detección de landmarks de mano con Python, OpenCV y MediaPipe." },
      { title: "Firmware ESP32", detail: "Servidor HTTP embebido en ESP32 que interpreta comandos y conmuta relés." },
      { title: "Control Dual", detail: "Soporte simultáneo por gestos, GUI de escritorio (Tkinter) y navegador." }
    ],
    githubUrl: "https://github.com/Erick-Zam/Python-IOT",
    isPrivate: true
  },
  {
    id: "biotea",
    title: "BioTea — Monitoreo IoT Agrícola",
    category: "IoT",
    year: 2024,
    featured: true,
    description: "Sistema IoT integral para monitoreo ambiental en cultivos de té biológico. Recolecta humedad, temperatura y luminosidad mediante nodos ESP32 y MQTT hacia una plataforma central.",
    technologies: ["TypeScript", "ESP32", "C++", "MQTT", "IoT"],
    features: [
      "Telemetría ambiental de sensores en tiempo real",
      "Alertas automáticas ante condiciones adversas",
      "Histórico de métricas para análisis de cultivos",
      "Dashboard de visualización de parcelas"
    ],
    githubUrl: "https://github.com/Erick-Zam/BioTea",
    isPrivate: false
  },
  {
    id: "diabetes-ia",
    title: "DiabetesIA — Predicción Clínica",
    category: "AI/Data",
    year: 2025,
    featured: true,
    description: "Modelo de Machine Learning expuesto vía FastAPI para estimar probabilidad de diabetes a partir de indicadores clínicos como glucosa, IMC y edad, con interfaz web interactiva.",
    technologies: ["Python", "Scikit-Learn", "FastAPI", "Pandas", "TypeScript"],
    features: [
      "Inferencia en tiempo real a través de API REST",
      "Evaluación de factores de riesgo clínico",
      "Formulario web claro para ingreso de indicadores médicos"
    ],
    githubUrl: "https://github.com/Erick-Zam/DiabetesIA",
    isPrivate: true
  },
  {
    id: "tj-irrigations",
    title: "Tj-Irrigations — Riego Inteligente",
    category: "IoT",
    year: 2024,
    description: "Sistema inteligente de gestión de riego agrícola que automatiza válvulas y bombas según lecturas de humedad del suelo, optimizando el consumo hídrico.",
    technologies: ["TypeScript", "React", "Node.js", "IoT"],
    features: [
      "Programación de horarios y zonas de riego",
      "Control manual y automático por umbrales de humedad",
      "Reportes históricos de consumo de agua"
    ],
    githubUrl: "https://github.com/Erick-Zam/Tj-Irrigations",
    isPrivate: true
  },
  {
    id: "ug-proyect",
    title: "UG-Proyect — Gestión Académica",
    category: "Web App",
    year: 2026,
    description: "Plataforma académica desarrollada para la Universidad de Guayaquil orientada a la organización de recursos estudiantiles y seguimiento de proyectos.",
    technologies: ["PHP", "MySQL", "JavaScript", "Bootstrap"],
    features: [
      "Administración de proyectos y entregables estudiantiles",
      "Gestión centralizada de recursos académicos"
    ],
    githubUrl: "https://github.com/Erick-Zam/UG-Proyect",
    isPrivate: true
  },
  {
    id: "traductor-ch-es-en",
    title: "Traductor Ch-Es-En",
    category: "AI/Data",
    year: 2025,
    description: "Herramienta en Python para traducción automatizada y asistida entre Chino, Español e Inglés, optimizada para documentos técnicos y subtítulos.",
    technologies: ["Python", "Pandas", "Translation API"],
    features: [
      "Traducción por lotes de archivos de texto y subtítulos",
      "Interfaz CLI rápida y exportación estándar"
    ],
    githubUrl: "https://github.com/Erick-Zam/Traductor-Ch-Es-En",
    isPrivate: false
  },
  {
    id: "tj-ble",
    title: "Tj-Ble — Diagnóstico IoT Bluetooth",
    category: "Mobile",
    year: 2025,
    description: "Aplicación móvil Bluetooth Low Energy (BLE) para configurar y diagnosticar dispositivos IoT en campo sin depender de conectividad a internet.",
    technologies: ["React Native", "BLE", "JavaScript"],
    features: [
      "Escaneo y emparejamiento rápido de nodos BLE",
      "Lectura y escritura de características de hardware",
      "Visualización de lecturas en vivo en campo"
    ],
    githubUrl: "https://github.com/Erick-Zam/Tj-Ble",
    isPrivate: true
  },
  {
    id: "travel-chatbot",
    title: "Travel Chatbot NLP",
    category: "AI/Data",
    year: 2025,
    description: "Asistente conversacional con procesamiento de lenguaje natural enfocado en turismo, capaz de sugerir destinos, hospedajes y rutas personalizadas.",
    technologies: ["Node.js", "NLP", "Dialogflow", "JavaScript"],
    features: [
      "Flujos conversacionales contextuales",
      "Recomendaciones turísticas personalizadas"
    ],
    githubUrl: "https://github.com/Erick-Zam/travel-chatbot",
    isPrivate: true
  },
  {
    id: "web-predic",
    title: "Web-Predic — Visualizador ML",
    category: "AI/Data",
    year: 2025,
    description: "Interfaz web en Streamlit para explorar datasets y ejecutar predicciones interactivas sobre modelos de Machine Learning entrenados en Python.",
    technologies: ["Python", "Streamlit", "Jupyter Notebook"],
    features: [
      "Ejecución interactiva de modelos predictivos",
      "Visualización clara de métricas y resultados"
    ],
    githubUrl: "https://github.com/Erick-Zam/Web-Predic",
    isPrivate: true
  },
  {
    id: "tj-tesis",
    title: "Tj-Tesis — Gestión Agrícola Web + Arduino",
    category: "IoT",
    year: 2025,
    description: "Plataforma de tesis que combina desarrollo web en PHP/MySQL con sensórica Arduino para el control y seguimiento de cultivos agrícolas.",
    technologies: ["PHP", "MySQL", "Arduino", "JavaScript"],
    features: [
      "Integración de lecturas de campo Arduino hacia servidor web",
      "Panel de registro y control para seguimiento agrícola"
    ],
    githubUrl: "https://github.com/Erick-Zam/Tj-Tesis",
    isPrivate: true
  }
];
