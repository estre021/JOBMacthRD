const cvApiService = require('../services/cvApiService');

async function verifyExtraction() {
    console.log("=== Test de Extracción de Datos ESTRUCTURADOS ===");
    
    // Simulamos texto de un CV
    const mockCV = `
        Juan Pérez
        Desarrollador Fullstack Senior
        Habilidades: React, Node.js, TypeScript, Docker, SQL
        Idiomas: Español (Nativo), Inglés (C1)
        Educación: Ingeniería en Sistemas, Universidad Autónoma de Santo Domingo (UASD)
    `;

    console.log("Probando extracción con prompt mejorado...");
    try {
        const result = await cvApiService.extractStructuredData(mockCV);
        console.log("RESULTADO:", JSON.stringify(result, null, 2));
        
        if (result && result.profesion) {
            console.log("✅ EXTRACCIÓN EXITOSA");
        } else {
            console.log("⚠️ No se extrajeron todos los datos, pero esto depende de la respuesta real de la API.");
        }
    } catch (e) {
        console.error("❌ ERROR EN TEST:", e.message);
    }
}

// Nota: Para ejecutar esto necesitas las variables de entorno configuradas en .env
require('dotenv').config();
verifyExtraction();
