import json
import requests
import time

# --- CONFIGURACIÓN ---
API_BASE_URL = "https://backend.erickvillon.dev" # Tu URL de backend
LOGIN_ENDPOINT = f"{API_BASE_URL}/auth/login"
PROJECTS_ENDPOINT = f"{API_BASE_URL}/projects"

# Tus credenciales de administrador (las que usas en el panel)
USER_EMAIL = "admin@erickvillon.dev"
USER_PASS = "admin123"

# Ruta al archivo de datos
DATA_FILE = "backend/setup/projects-dump.json"

def upload_data():
    try:
        # 1. Iniciar Sesión para obtener el Token
        print(f"🚀 Iniciando sesión en {API_BASE_URL}...")
        login_res = requests.post(LOGIN_ENDPOINT, json={
            "email": USER_EMAIL,
            "password": USER_PASS
        })
        
        if login_res.status_code != 200 and login_res.status_code != 201:
            print(f"❌ Error de login: {login_res.text}")
            return

        token = login_res.json().get("access_token")
        headers = {"Authorization": f"Bearer {token}"}
        print("✅ Autenticación exitosa.")

        # 2. Leer el archivo JSON
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            projects = json.load(f)
        
        print(f"📦 Se encontraron {len(projects)} proyectos para subir.")

        # 3. Subir proyectos uno por uno
        success_count = 0
        for project in projects:
            print(f"📤 Subiendo: {project.get('title')}...", end="\r")
            
            # Limpiamos campos nulos o IDs si existen para evitar conflictos
            if "_id" in project: del project["_id"]
            if "createdAt" in project: del project["createdAt"]
            if "updatedAt" in project: del project["updatedAt"]

            res = requests.post(PROJECTS_ENDPOINT, json=project, headers=headers)
            
            if res.status_code == 200 or res.status_code == 201:
                success_count += 1
            else:
                print(f"\n⚠️ Error subiendo {project.get('title')}: {res.status_code} - {res.text}")
            
            time.sleep(0.1) # Pequeña pausa para no saturar

        print(f"\n\n✨ Proceso terminado!")
        print(f"✅ Proyectos cargados con éxito: {success_count}/{len(projects)}")

    except Exception as e:
        print(f"💥 Error crítico: {e}")

if __name__ == "__main__":
    upload_data()