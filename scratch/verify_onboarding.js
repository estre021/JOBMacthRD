const cvApiService = require('../services/cvApiService');
const Trabajador = require('../models/Trabajador');

async function verifyOnboardingFix() {
    console.log("=== Verificando Fix de Onboarding (Sin Oferta) ===");
    
    // 1. Crear un trabajador de prueba si no existe
    const [trabajador] = await Trabajador.findOrCreate({
        where: { email: 'test_ai_fix@example.com' },
        defaults: {
            nombre: 'Test AI Fix',
            cedula: '001-0000000-0',
            perfil_completado: true,
            quiz_completado: false
        }
    });

    console.log(`Trabajador de prueba: ${trabajador.id}`);

    // 2. Simular payload de onboarding (Objeto, sin oferta)
    const payload = {
        profesion: "Desarrollador Frontend",
        experiencia: "3",
        ingles: "Intermedio",
        habilidades: "React, CSS, HTML",
        objetivos: "Crecer profesionalmente en una empresa tech."
    };

    console.log("Llamando a submitQuizAndEvaluate en modo General...");
    try {
        const result = await cvApiService.submitQuizAndEvaluate(trabajador.id, payload);
        console.log("RESULTADO:", JSON.stringify(result, null, 2));
        
        if (result.success) {
            console.log("✅ PROCESAMIENTO EXITOSO");
            
            // 3. Verificar base de datos
            const updated = await Trabajador.findByPk(trabajador.id);
            console.log(`Puntaje en BD: ${updated.cv_score}`);
            console.log(`Quiz Completado: ${updated.quiz_completado}`);
            
            if (updated.quiz_completado && updated.cv_score !== null) {
                console.log("✅ PERSISTENCIA EN BD EXITOSA");
            } else {
                console.log("❌ FALLO EN PERSISTENCIA");
            }
        } else {
            console.log("❌ FALLO EN EVALUACIÓN:", result.error);
        }
    } catch (e) {
        console.error("❌ ERROR EN TEST:", e.message);
    }
}

require('dotenv').config();
verifyOnboardingFix().then(() => process.exit());
