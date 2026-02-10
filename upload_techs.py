import json
import requests
import time

# --- CONFIGURACIÓN ---
API_BASE_URL = "https://backend.erickvillon.dev"
LOGIN_ENDPOINT = f"{API_BASE_URL}/auth/login"
TECHS_ENDPOINT = f"{API_BASE_URL}/technologies"

# Credenciales
USER_EMAIL = "admin@erickvillon.dev"
USER_PASS = "admin123"

# Nueva lista expandida con categorías del UI
TECHNOLOGIES = [
    # DevOps & Tools
    {"name": "Dokploy", "category": "DevOps & Tools", "icon": "dokploy"},
    {"name": "Traefik", "category": "DevOps & Tools", "icon": "traefik"},
    {"name": "Portainer", "category": "DevOps & Tools", "icon": "portainer"},
    {"name": "Netdata", "category": "DevOps & Tools", "icon": "netdata"},
    {"name": "Nginx", "category": "DevOps & Tools", "icon": "nginx"},
    {"name": "PM2", "category": "DevOps & Tools", "icon": "pm2"},
    {"name": "Docker", "category": "DevOps & Tools", "icon": "docker"},
    {"name": "Linux", "category": "DevOps & Tools", "icon": "linux"},
    {"name": "GitHub Actions", "category": "DevOps & Tools", "icon": "github-actions"},
    
    # Data & Persistence
    {"name": "MongoDB", "category": "Data & Persistence", "icon": "mongodb"},
    {"name": "PostgreSQL", "category": "Data & Persistence", "icon": "postgresql"},
    {"name": "MySQL", "category": "Data & Persistence", "icon": "mysql"},
    {"name": "Redis", "category": "Data & Persistence", "icon": "redis"},
    {"name": "SQLite", "category": "Data & Persistence", "icon": "sqlite"},
    
    # Backend
    {"name": "Node.js", "category": "Backend", "icon": "nodejs"},
    {"name": "NestJS", "category": "Backend", "icon": "nestjs"},
    {"name": "Python", "category": "Backend", "icon": "python"},
    {"name": "PHP", "category": "Backend", "icon": "php"},
    {"name": "Go", "category": "Backend", "icon": "go"},
    
    # Frontend
    {"name": "React", "category": "Frontend", "icon": "react"},
    {"name": "Next.js", "category": "Frontend", "icon": "nextjs"},
    {"name": "TypeScript", "category": "Frontend", "icon": "typescript"},
    {"name": "JavaScript", "category": "Frontend", "icon": "javascript"},
    {"name": "Tailwind CSS", "category": "Frontend", "icon": "tailwind"},
    {"name": "Vite", "category": "Frontend", "icon": "vite"},
    
    # IoT
    {"name": "Arduino", "category": "IoT", "icon": "arduino"},
    {"name": "ESP32", "category": "IoT", "icon": "esp32"},
    {"name": "MQTT", "category": "IoT", "icon": "mqtt"}
]

def update_all_techs():
    try:
        # 1. Login
        print(f"🚀 Iniciando sesión...")
        login_res = requests.post(LOGIN_ENDPOINT, json={"email": USER_EMAIL, "password": USER_PASS})
        if login_res.status_code not in [200, 201]:
            print(f"❌ Error login: {login_res.text}")
            return
        token = login_res.json().get("access_token")
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Obtener lo que ya existe para no duplicar
        print("📡 Verificando tecnologías existentes...")
        existing_res = requests.get(TECHS_ENDPOINT, headers=headers)
        existing_names = []
        if existing_res.status_code == 200:
            existing_names = [t['name'].lower() for t in existing_res.json()]

        # 3. Subir solo las nuevas o actualizar categorías
        success_count = 0
        skipped_count = 0
        
        for tech in TECHNOLOGIES:
            if tech['name'].lower() in existing_names:
                print(f"⏭️  Saltando (ya existe): {tech['name']}...", end="\r")
                skipped_count += 1
                continue
                
            print(f"📤 Subiendo: {tech['name']} ({tech['category']})...", end="\r")
            res = requests.post(TECHS_ENDPOINT, json=tech, headers=headers)
            if res.status_code in [200, 201]:
                success_count += 1
            else:
                print(f"\n⚠️ Error en {tech['name']}: {res.text}")
            time.sleep(0.05)

        print(f"\n\n✨ ¡Actualización completada!")
        print(f"✅ Nuevas agregadas: {success_count}")
        print(f"⏭️  Ya existentes: {skipped_count}")
        print(f"📦 Total en servidor: {success_count + skipped_count}")

    except Exception as e:
        print(f"💥 Error: {e}")

if __name__ == "__main__":
    update_all_techs()
