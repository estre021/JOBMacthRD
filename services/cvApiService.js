const Trabajador = require('../models/Trabajador');

let cvApiKey = null;
const CV_API_URL = process.env.CV_API_URL || 'https://cv-api-uleg.onrender.com';
const API_USERNAME = process.env.CV_API_USERNAME || 'jobmatch_system';
const API_PASSWORD = process.env.CV_API_PASSWORD || 'jobmatch_secure_pwd_123';

/**
 * Autentica contra la CV-Api para obtener la API Key (Paso 2.2 a 2.5)
 */
const parseJsonResponse = async (response) => {
    const text = await response.text();
    try {
        return JSON.parse(text);
    } catch (error) {
        throw new Error(`Invalid JSON from AI API (${response.status}): ${text.slice(0, 300)}`);
    }
};

const getApiKey = async () => {
    if (cvApiKey) return cvApiKey;

    try {
        const loginForm = new URLSearchParams();
        loginForm.append('username', API_USERNAME);
        loginForm.append('password', API_PASSWORD);

        // 1. Obtener Token
        const loginRes = await fetch(`${CV_API_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: loginForm.toString()
        });

        if (!loginRes.ok) {
            const body = await loginRes.text();
            throw new Error(`Fallo de autenticación con la API de IA (${loginRes.status}): ${body.slice(0, 300)}`);
        }
        const loginData = await parseJsonResponse(loginRes);
        const token = loginData.access_token;

        // 2. Obtener API Key (Paso 2.4 - POST to /api/create/key)
        const keyRes = await fetch(`${CV_API_URL}/api/create/key`, {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: loginForm.toString()
        });

        if (!keyRes.ok) {
            const body = await keyRes.text();
            throw new Error(`Fallo al obtener API Key (${keyRes.status}): ${body.slice(0, 300)}`);
        }
        const keyData = await parseJsonResponse(keyRes);
        cvApiKey = keyData.api_key;
        return cvApiKey;
    } catch (error) {
        console.error("IA API Error (Auth):", error.message);
        return null;
    }
};

/**
 * Evalúa el perfil usando el Paso 4a: POST /api/curriculum
 */
const evaluateProfile = async (textContent) => {
    try {
        const apiKey = await getApiKey();
        if (!apiKey) return null;

        const res = await fetch(`${CV_API_URL}/api/curriculum`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content: textContent })
        });

        if (!res.ok) return null;
        const data = await parseJsonResponse(res);
        
        // Retornar el objeto completo (Estructura 3.1 + campo "document")
        return data;
    } catch (error) {
        console.error("IA API Error (Evaluation):", error.message);
        return null;
    }
};

/**
 * Genera el Quiz de 10 preguntas (Paso 2.8)
 */
const generateJobQuiz = async (ofertaTitulo, requisitos, perfilTrabajador) => {
    try {
        const apiKey = await getApiKey();
        if (!apiKey) return null;

        const content = `GENERAR QUIZ DE 10 PREGUNTAS. Oferta: ${ofertaTitulo}. Requisitos: ${requisitos}. Candidato: ${perfilTrabajador}`;
        
        const res = await fetch(`${CV_API_URL}/api/curriculum/quiz`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                content,
                requirements: requisitos 
            })
        });

        if (!res.ok) {
            const body = await res.text();
            console.error(`IA API Error (Quiz): status=${res.status} body=${body.slice(0, 300)}`);
            return null;
        }

        const data = await parseJsonResponse(res);
        return data.result;
    } catch (error) {
        console.error("IA API Error (Quiz):", error.message || error);
        return null;
    }
};

/**
 * Evalúa las respuestas del Quiz y retorna resultado estructurado
 */
const submitQuizAndEvaluate = async (trabajadorId, payload = {}) => {
    try {
        const ofertaTitulo = payload.ofertaTitulo || payload.title || payload.oferta_title;
        const requisitos = payload.requisitos || payload.requirements || payload.oferta_requisitos;
        const respuestas = payload.respuestas || payload.answers || payload.quizAnswers || payload.answersQuiz || payload;

        let finalOfertaTitulo = ofertaTitulo;
        let finalRequisitos = requisitos;

        // Soporte para Onboarding General (si no hay oferta)
        if (!finalOfertaTitulo || !finalRequisitos) {
            console.log("Modo: Onboarding General (Sin oferta específica)");
            finalOfertaTitulo = "Perfil Profesional General";
            finalRequisitos = "Evaluación de competencias generales, habilidades técnicas y objetivos profesionales.";
        }

        // Normalizar respuestas: aceptar objeto (del frontend) y convertir a array si es necesario
        let respuestasFinales = [];
        if (respuestas && typeof respuestas === 'object' && !Array.isArray(respuestas)) {
            // Convertir { "Pregunta": "Respuesta" } a un formato que la IA entienda bien
            respuestasFinales = Object.entries(respuestas).map(([label, value]) => ({ label, value }));
        } else if (Array.isArray(respuestas)) {
            respuestasFinales = respuestas;
        }

        const evaluation = await evaluateCandidateSubmission(finalOfertaTitulo, finalRequisitos, respuestasFinales);
        
        if (!evaluation) {
            return { success: false, error: 'La IA no devolvió una evaluación válida.' };
        }

        // ACTUALIZAR BASE DE DATOS
        const trabajador = await Trabajador.findByPk(trabajadorId);
        if (trabajador) {
            await trabajador.update({
                cv_score: evaluation.puntuacion || 0,
                cv_evaluation: evaluation,
                quiz_completado: true,
                // Si es onboarding, actualizamos también campos básicos si vienen en el payload
                profesion: payload.profesion || trabajador.profesion,
                habilidades: payload.habilidades || trabajador.habilidades,
                experiencia: payload.experiencia || trabajador.experiencia
            });
            console.log(`Base de datos actualizada para trabajador ${trabajadorId}. Score: ${evaluation.puntuacion}`);
        }

        return { success: true, evaluation };
    } catch (error) {
        console.error('Error in submitQuizAndEvaluate:', error);
        return { success: false, error: error.message || 'Error interno evaluando el quiz.' };
    }
};

/**
 * Evalúa las respuestas del Quiz (Paso 4a adaptado)
 */
const evaluateCandidateSubmission = async (ofertaTitulo, requisitos, respuestas) => {
    try {
        const apiKey = await getApiKey();
        if (!apiKey) return null;

        const content = `EVALUAR CANDIDATO. Oferta: ${ofertaTitulo}. Requisitos: ${requisitos}. Respuestas: ${JSON.stringify(respuestas)}`;
        
        const res = await fetch(`${CV_API_URL}/api/curriculum`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        });

        if (!res.ok) {
            const body = await res.text();
            console.error(`IA API Error (Evaluation): status=${res.status} body=${body.slice(0, 300)}`);
            return null;
        }

        const data = await parseJsonResponse(res);
        const evalResult = data.result;

        // Convertir evaluación de IA a formato de postulación
        return {
            aprobado: (evalResult.global_score >= 70), // Criterio de aprobación
            puntuacion: evalResult.global_score,
            mensaje: evalResult.evaluation ? evalResult.evaluation.adaption_for_position.comment : "Evaluación completada."
        };
    } catch (error) {
        return { aprobado: false, mensaje: "Error evaluando con la IA." };
    }
};

/**
 * Extrae datos estructurados usando el motor de pre-llenado (Paso 2.8 / 3.2)
 */
const extractStructuredData = async (textContent) => {
    try {
        const apiKey = await getApiKey();
        if (!apiKey) return null;

    const content = `EXTRACCIÓN DE PERFIL PROFESIONAL (SIN OFERTA). Analiza el siguiente CV y extrae: profesión, habilidades (skills), idiomas y nivel educativo. Si no encuentras alguno, deja el valor en blanco. CV: ${textContent.substring(0, 6000)}`;

        const res = await fetch(`${CV_API_URL}/api/curriculum/quiz`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                content,
                requirements: "Extracción de datos de perfil profesional para base de datos."
            })
        });

        if (!res.ok) {
            const body = await res.text();
            console.error(`IA API Error (Extract Structured Data): status=${res.status} body=${body.slice(0, 300)}`);
            return null;
        }
        const data = await parseJsonResponse(res);
        const quiz = data.result;
        
        let extracted = {
            profesion: '',
            habilidades: '',
            idiomas: '',
            nivel_educativo: ''
        };

        // Recorrer el Quiz para buscar campos pre-llenados (Sección 3.2)
        if (quiz && quiz.sections) {
            quiz.sections.forEach(section => {
                if (section.questions) {
                    section.questions.forEach(q => {
                        const field = (q.field_name || q.label || "").toLowerCase();
                        const val = q.prefilled_value || q.value || "";
                        
                        if (!val) return;

                        // Mapeo flexible con sinónimos
                        if (field.includes('profesion') || field.includes('title') || field.includes('puesto') || field.includes('cargo') || field.includes('role')) {
                            extracted.profesion = val;
                        }
                        if (field.includes('idioma') || field.includes('language') || field.includes('lengua')) {
                            extracted.idiomas = val;
                        }
                        if (field.includes('educacion') || field.includes('estudio') || field.includes('formacion') || field.includes('universidad') || field.includes('education') || field.includes('nivel')) {
                            extracted.nivel_educativo = val;
                        }
                        if (field.includes('habilidad') || field.includes('skill') || field.includes('conocimiento') || field.includes('tecnolog')) {
                            const skillVal = Array.isArray(val) ? val.join(', ') : val;
                            extracted.habilidades = extracted.habilidades ? extracted.habilidades + ', ' + skillVal : skillVal;
                        }
                    });
                }
            });
        }

        return extracted;
    } catch (error) {
        console.error("Error en extracción profunda:", error);
        return null;
    }
};

module.exports = {
    CV_API_URL,
    evaluateProfile,
    extractStructuredData,
    generateJobQuiz,
    evaluateCandidateSubmission,
    submitQuizAndEvaluate
};
