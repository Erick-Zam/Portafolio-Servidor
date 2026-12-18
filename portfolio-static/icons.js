const TECH_ICONS = {
  "React": {
    color: "#61DAFB",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="2.1" fill="currentColor"/><g stroke="currentColor" stroke-width="1.4"><ellipse cx="12" cy="12" rx="10" ry="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/></g></svg>`
  },
  "React Native": {
    color: "#61DAFB",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="11.5" r="1.4" fill="currentColor"/><ellipse cx="12" cy="11.5" rx="4.2" ry="1.8" stroke="currentColor" stroke-width="1.1"/><ellipse cx="12" cy="11.5" rx="4.2" ry="1.8" stroke="currentColor" stroke-width="1.1" transform="rotate(60 12 11.5)"/><ellipse cx="12" cy="11.5" rx="4.2" ry="1.8" stroke="currentColor" stroke-width="1.1" transform="rotate(120 12 11.5)"/></svg>`
  },
  "Expo": {
    color: "currentColor",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 18.5 10.6 5.8c.6-1.1 2.2-1.1 2.8 0l7.1 12.7c.4.8-.2 1.5-1 1.5-.7 0-1.2-.4-1.6-1.1L12 9.4l-5.9 9.5c-.4.7-.9 1.1-1.6 1.1-.8 0-1.4-.7-1-1.5Z" fill="currentColor"/></svg>`
  },
  "Android Studio": {
    color: "#3DDC84",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.5 15.5a6.5 6.5 0 0 1 13 0v1.5h-13v-1.5Z" fill="currentColor"/><path d="M8.5 7.5 6.8 5M15.5 7.5 17.2 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9.5" cy="12.5" r="1" fill="#052e16"/><circle cx="14.5" cy="12.5" r="1" fill="#052e16"/></svg>`
  },
  "BLE": {
    color: "#0082FC",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 7 10 10-5 4V3l5 4L7 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "Next.js": {
    color: "currentColor",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 16V8.5l8 10.2M15.5 8.5v5.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "TypeScript": {
    color: "#3178C6",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="currentColor"/><path d="M6.5 11.5h5.2M9.1 11.5v6.2M17.3 12.8c-.4-.7-1.1-1.1-2-1.1-1.2 0-1.9.6-1.9 1.4 0 .9.7 1.3 2 1.6 1.5.4 2.3.9 2.3 2.1 0 1.2-1 2.1-2.5 2.1-1.2 0-2.1-.5-2.6-1.3" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>`
  },
  "JavaScript": {
    color: "#EAB308",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="currentColor"/><path d="M10.5 11v5.2c0 1.4-.7 2.1-1.9 2.1-.8 0-1.4-.3-1.8-.9M17.4 12.5c-.4-.7-1-1.1-1.9-1.1-1.1 0-1.8.5-1.8 1.3 0 .9.7 1.2 1.9 1.6 1.4.4 2.2.9 2.2 2.1 0 1.2-1 2-2.4 2-1.1 0-2-.5-2.5-1.3" stroke="#18181b" stroke-width="1.8" stroke-linecap="round"/></svg>`
  },
  "Tailwind CSS": {
    color: "#06B6D4",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.39 10.85 14.52 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.48 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.11 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.48 12 7 12Z"/></svg>`
  },
  "Vite": {
    color: "#8B5CF6",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 5.2 12 20.5 20.5 5.2 12 7.4 3.5 5.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.6 3.5 9.5 12h3.2l-1.3 5.5 5.2-7.5h-3.3l.3-6.5Z" fill="#FACC15"/></svg>`
  },
  "Node.js": {
    color: "#5FA04E",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.4 20.2 7.1v9.8L12 21.6 3.8 16.9V7.1L12 2.4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 15V9l5.6 6V9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "NestJS": {
    color: "#E0234E",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.8 6.4c-.6 1.5-2 2.3-3.4 2.1.6-1.2.4-2.8-.6-3.9-1.2-1.3-3.3-1.7-5.1-1-2.5.9-4.5 3.3-5.2 6.1-.8 3.2.2 6.6 2.7 8.7 2.4 2 6.1 2.4 9 .9 2.4-1.3 4-3.8 4.2-6.5.2-2.4-.5-4.8-1.6-6.4Zm-4.9 10.2c-2.2.8-4.7.2-6-1.5-1.1-1.5-1.2-3.6-.3-5.2.9-1.6 2.8-2.4 4.6-2 1.1.3 1.9 1.1 2.1 2.1.2 1-.3 2-1.2 2.4-.7.3-1.6.1-2-.5.8-.1 1.3-.8 1.2-1.5-.1-.7-.8-1.2-1.6-1-1.1.2-1.8 1.4-1.6 2.6.2 1.5 1.7 2.5 3.3 2.3 1.9-.2 3.4-1.9 3.6-3.8.2 2.8-.5 5.2-2.1 6.1Z"/></svg>`
  },
  "Python": {
    color: "#3776AB",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11.9 3C8.5 3 8.8 4.5 8.8 4.5V6.8h3.4v.8H7.4S4 7.2 4 11.4s2.9 4.1 2.9 4.1h1.7v-2s-.1-2.9 2.9-2.9h4.4s2.7 0 2.7-2.6V5.5S19 3 11.9 3Z" fill="#3776AB"/><path d="M12.1 21c3.4 0 3.1-1.5 3.1-1.5v-2.3h-3.4v-.8h4.8s3.4.4 3.4-3.8-2.9-4.1-2.9-4.1h-1.7v2s.1 2.9-2.9 2.9H8.1s-2.7 0-2.7 2.6v2.5S5 21 12.1 21Z" fill="#FFD43B"/><circle cx="10.2" cy="5.2" r=".9" fill="#fff"/><circle cx="13.8" cy="18.8" r=".9" fill="#18181b"/></svg>`
  },
  "PHP": {
    color: "#777BB4",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><ellipse cx="12" cy="12" rx="10" ry="6" fill="currentColor"/><text x="12" y="14.5" text-anchor="middle" fill="#fff" font-family="ui-monospace, monospace" font-weight="800" font-size="7.5">php</text></svg>`
  },
  "Go": {
    color: "#00ADD8",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 9.5h4.2M2 12.2h3.8M3.4 14.9h3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><text x="15.2" y="15.2" text-anchor="middle" fill="currentColor" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5">Go</text></svg>`
  },
  "MongoDB": {
    color: "#47A248",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.6 2.5c-.2-.3-.6-.3-.8 0C9.7 5.2 6.8 8.3 6.8 13c0 3.5 2.1 6.1 4.6 7.3v1.5c0 .4.3.7.7.7s.7-.3.7-.7v-1.5c2.5-1.2 4.6-3.8 4.6-7.3 0-4.7-2.9-7.8-4.8-10.5Zm-.6 15.8c-.4-1.9-.4-4.7 0-9.1.4 4.4.4 7.2 0 9.1Z"/></svg>`
  },
  "PostgreSQL": {
    color: "#4169E1",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16.8 6.4c-1.5-1.6-4.2-2.2-6.5-1.5-2.6.8-4.3 3.2-4.1 6 .2 2.4 1.5 4.2 3.3 5.1.8.4 1.2 1.2 1.2 2.1 0 1.4 1.1 2.4 2.4 2.4 1.2 0 2.1-.8 2.2-2 .1-1 .4-1.8 1-2.5 1.3-1.4 2.2-3.4 2.1-5.6-.1-1.6-.6-3-1.6-4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10.2" cy="10" r="1" fill="currentColor"/><path d="M14.5 13.5c1.5.5 3.3-.2 4-1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
  },
  "MySQL": {
    color: "#00758F",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><ellipse cx="12" cy="6.2" rx="7.5" ry="3" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 6.2v11.6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6.2" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" stroke="currentColor" stroke-width="1.5"/></svg>`
  },
  "Redis": {
    color: "#FF4438",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4.5 21 8.5 12 12.5 3 8.5 12 4.5Z" fill="currentColor"/><path d="M3 12.2 12 16.2 21 12.2M3 15.8 12 19.8 21 15.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "SQLite": {
    color: "#0F80CC",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2.5" stroke="currentColor" stroke-width="1.7"/><path d="M16.5 6.5c-4.2 1.8-6.8 5.2-7.8 10.5M10.5 11.5l3.5-1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`
  },
  "Docker": {
    color: "#2496ED",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 10.5h2.3V13h-2.3v-2.5Zm-3 0h2.3V13h-2.3v-2.5Zm-3 0h2.3V13H7.5v-2.5Zm-3 0h2.3V13H4.5v-2.5Zm6-3h2.3V10h-2.3V7.5Zm-3 0h2.3V10H7.5V7.5Zm6 0h2.3V10h-2.3V7.5Zm-3-3h2.3V7h-2.3V4.5Zm11.7 8.4c-.5-.4-1.6-.5-2.4-.3-.1-.9-.7-1.7-1.5-2.2l-.3-.2-.2.3c-.4.7-.5 1.8-.2 2.6-.4.3-1.2.5-2 .5H2.6l-.1.4c-.2 1.8.1 3.6 1 5 1 1.5 2.7 2.3 5 2.3 4.6 0 8.1-2.1 9.8-6.1.7 0 2.1 0 2.8-1.4l.1-.3-.2-.3Z"/></svg>`
  },
  "Nginx": {
    color: "#009639",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.4 20.3 7.2v9.6L12 21.6 3.7 16.8V7.2L12 2.4Z" fill="currentColor"/><path d="M8.8 16V8l6.4 8V8" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "Linux": {
    color: "#F59E0B",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="m7.5 9.5 3 2.5-3 2.5M12.5 14.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "GitHub Actions": {
    color: "#2088FF",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M10 8.5 16 12l-6 3.5v-7Z" fill="currentColor"/></svg>`
  },
  "Traefik": {
    color: "#24A1C1",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" stroke="currentColor" stroke-width="1.7"/><path d="M8 10h8M12 10v7M9.5 13.5 12 17l2.5-3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "Portainer": {
    color: "#13BEF9",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.2" fill="currentColor"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`
  },
  "Dokploy": {
    color: "#10B981",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" stroke="currentColor" stroke-width="1.5"/></svg>`
  },
  "PM2": {
    color: "#8B5CF6",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M6.5 12h3l1.5-3.5 2 7 1.5-3.5h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "Netdata": {
    color: "#00AB44",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 17V7l5.5 10V7M13.5 7h3a4 4 0 0 1 0 10h-3V7Z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  "ESP32": {
    color: "#E7352C",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.7"/><rect x="9.5" y="9.5" width="5" height="5" rx=".8" fill="currentColor"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`
  },
  "Arduino": {
    color: "#00979D",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.5 15.5a3.5 3.5 0 1 1 0-7c2.4 0 3.7 2.2 4.5 3.5.8 1.3 2.1 3.5 4.5 3.5a3.5 3.5 0 1 0 0-7c-2.4 0-3.7 2.2-4.5 3.5-.8 1.3-2.1 3.5-4.5 3.5Z" stroke="currentColor" stroke-width="2"/><path d="M6.2 12h2.6M15.2 12h2.6M16.5 10.7v2.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`
  },
  "MQTT": {
    color: "#A855F7",
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="6" cy="18" r="2" fill="currentColor"/><path d="M6 12.5A5.5 5.5 0 0 1 11.5 18M6 8a10 10 0 0 1 10 10M6 3.5A14.5 14.5 0 0 1 20.5 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
  }
};

export const UI_ICONS = {
  github: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>`,
  external: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  eye: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`
};

export function getTechIcon(name) {
  return (
    TECH_ICONS[name] || {
      color: "var(--primary)",
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m8 9-3 3 3 3M16 9l3 3-3 3M14 5l-4 14" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    }
  );
}
