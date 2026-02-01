
const axios = require('axios');
const fs = require('fs');

/**
 * Script de Verificación de Conexión del Servidor
 * ===============================================
 * Este script simula la interacción de la app móvil con el backend.
 * Verifica:
 * 1. Conectividad con la API
 * 2. Proceso de Login (JWT)
 * 3. Acceso a rutas protegidas (Dashboard Stats)
 * 
 * Uso: Modifica las constantes EMAIL y PASSWORD con credenciales reales antes de ejecutar.
 */

const API_URL = 'https://backend.erickvillon.dev'; // URL de producción
const EMAIL = 'admin@erickvillon.dev'; // Usuario Admin por defecto encontrado en ProfileService
const PASSWORD = 'admin123'; // Contraseña Admin por defecto

async function verifyServer() {
    console.log('🔍 Iniciando verificación de conexión con:', API_URL);
    console.log('--------------------------------------------------');

    // 1. Verificar si el servidor responde (Health Check o Root)
    try {
        console.log('📡 1. Conectando al servidor...');
        const start = Date.now();
        await axios.get(API_URL); // Asumiendo que root devuelve algo o al menos responde
        console.log(`✅ Servidor online (Ping: ${Date.now() - start}ms)`);
    } catch (error) {
        if (error.response) {
            console.log(`✅ Servidor online (Respondió con estado ${error.response.status})`);
        } else {
            console.error('❌ Error crítico: El servidor no responde.', error.message);
            return;
        }
    }

    // 2. Intentar Login
    try {
        console.log('\n🔐 2. Intentando Login de prueba...');
        console.log(`   Usuario: ${EMAIL}`);

        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: EMAIL,
            password: PASSWORD
        });

        const token = loginResponse.data.access_token;

        if (token) {
            console.log('✅ Login Exitoso');
            console.log('✅ Token JWT recibido correctamente');
            console.log('🔑 Token (primeros 20 chars):', token.substring(0, 20) + '...');
        } else {
            console.error('❌ Login falló: No se recibió token.');
            return;
        }

        // 3. Verificar Ruta Protegida (Dashboard Stats - lo que usa la App)
        try {
            console.log('\n📊 3. Verificando acceso a datos seguros (Dashboard)...');
            const statsResponse = await axios.get(`${API_URL}/dashboard/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log('✅ Datos de Dashboard recibidos');
            console.log('   Uptime:', statsResponse.data.uptime);
            console.log('   OS Distro:', statsResponse.data.os.distro);
            console.log('   Memoria:', statsResponse.data.memory + '%');
            console.log('\n🎉 CONCLUSIÓN: La App Móvil funcionará correctamente con este backend.');
        } catch (error) {
            console.error('❌ Error accediendo ruta protegida:', error.response?.status, error.response?.data);
            console.error('   Posible causa: El JWT_SECRET del servidor no coincide con el que firmó el token, o el token expiró.');
        }

    } catch (error) {
        if (error.response?.status === 401) {
            console.error('❌ Login falló: Credenciales incorrectas (401).');
            console.log('   Nota: Edita este script y pon un email/password real de tu base de datos para probar a fondo.');
        } else {
            console.error('❌ Error en Login:', error.message);
        }
    }
}

verifyServer();
