const pdf = require('pdf-parse');
const Trabajador = require('../models/Trabajador');
const fs = require('fs');
const path = require('path');
const cvApiService = require('../services/cvApiService');

// Ver perfil de trabajador
const verPerfil = async (req, res) => {
    try {
        const trabajador = await Trabajador.findByPk(req.params.id);
        if (!trabajador) return res.status(404).json({ error: 'Trabajador no encontrado' });
        res.json(trabajador);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener perfil' });
    }
};

// Actualizar perfil
const actualizarPerfil = async (req, res) => {
    try {
        const trabajador = await Trabajador.findByPk(req.params.id);
        if (!trabajador) return res.status(404).json({ error: 'Trabajador no encontrado' });
        
        let updateData = { ...req.body };
        
        if (req.files && req.files['foto_perfil'] && req.files['foto_perfil'].length > 0) {
            updateData.foto_perfil = '/uploads/perfiles/' + req.files['foto_perfil'][0].filename;
        }

        if (updateData.certificados) {
            try {
                if (typeof updateData.certificados === 'string') {
                    updateData.certificados = JSON.parse(updateData.certificados);
                }
                
                // If there are uploaded certificate images, map them to certificates that need files
                if (req.files && req.files['certificados_imgs'] && req.files['certificados_imgs'].length > 0) {
                    let imgIndex = 0;
                    updateData.certificados = updateData.certificados.map(cert => {
                        // If the certificate is marked as 'NEW_FILE', replace it with the uploaded file URL
                        if (cert.archivo === 'NEW_FILE' && imgIndex < req.files['certificados_imgs'].length) {
                            cert.archivo = '/uploads/certificados/' + req.files['certificados_imgs'][imgIndex].filename;
                            imgIndex++;
                        }
                        return cert;
                    });
                }
            } catch (e) {
                console.error("Error parsing certificados JSON", e);
            }
        }
        
        await trabajador.update(updateData);
        res.json(trabajador);
    } catch (error) {
        console.error("Error al actualizar perfil:", error);
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

// Eliminar cuenta
const eliminarCuenta = async (req, res) => {
    try {
        const trabajador = await Trabajador.findByPk(req.params.id);
        if (!trabajador) return res.status(404).json({ error: 'Trabajador no encontrado' });
        
        await trabajador.destroy();
        res.json({ mensaje: 'Cuenta eliminada correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar' });
    }
};

const completarPerfil = async (req, res) => {
    try {
        console.log("Iniciando completarPerfil...");
        
        // Verificación de sesión robusta
        if (!req.user || !req.user.id) {
            console.error("Sesión no encontrada o ID de usuario ausente");
            return res.status(401).json({ error: 'Sesión expirada o inválida. Por favor, inicia sesión de nuevo.' });
        }

        const trabajador = await Trabajador.findByPk(req.user.id);
        if (!trabajador) {
            console.error("Trabajador no encontrado en BD para ID:", req.user.id);
            return res.status(404).json({ error: 'Perfil de trabajador no encontrado.' });
        }

        const { cedula, telefono, ubicacion, profesion, experiencia, habilidades, idiomas, nivel_educativo, portafolio_url, certificados_text } = req.body;

        if (!req.file && !trabajador.curriculum_pdf) {
            return res.status(400).json({ error: 'El curriculum en PDF es obligatorio.' });
        }

        let updateData = {
            cedula,
            telefono,
            ubicacion,
            profesion,
            experiencia: experiencia ? parseInt(experiencia) : 0,
            habilidades: habilidades || trabajador.habilidades,
            idiomas: idiomas || trabajador.idiomas,
            nivel_educativo: nivel_educativo || trabajador.nivel_educativo,
            portafolio_url: portafolio_url || trabajador.portafolio_url,
            perfil_completado: true
        };

        if (certificados_text) {
            const nombres = certificados_text.split(',').map(c => c.trim()).filter(c => c);
            if (nombres.length > 0) {
                const currentCerts = Array.isArray(trabajador.certificados) ? trabajador.certificados : (trabajador.certificados ? JSON.parse(trabajador.certificados) : []);
                const nuevosCerts = nombres.map(nombre => ({ nombre, archivo: null }));
                updateData.certificados = [...currentCerts, ...nuevosCerts];
            }
        }

        if (req.file) {
            const pdfPath = req.file.path;
            console.log("Procesando PDF:", pdfPath);
            const cvUrl = '/uploads/curriculums/' + req.file.filename;
            updateData.curriculum_pdf = cvUrl;

            // Agregar el CV a la lista de certificados automáticamente
            let currentCerts = updateData.certificados || trabajador.certificados || [];
            if (typeof currentCerts === 'string') currentCerts = JSON.parse(currentCerts);
            
            // Evitar duplicados del CV en certificados
            const yaExisteCV = currentCerts.some(c => c.nombre === 'Curriculum Vitae' || c.archivo === cvUrl);
            if (!yaExisteCV) {
                currentCerts.push({
                    nombre: 'Curriculum Vitae',
                    archivo: cvUrl
                });
                updateData.certificados = currentCerts;
            }
            
            try {
                // EXTRAER TEXTO DEL PDF Y EVALUAR CON IA
                if (!fs.existsSync(pdfPath)) {
                    console.error("Archivo no encontrado en:", pdfPath);
                } else {
                    const dataBuffer = fs.readFileSync(pdfPath);
                    console.log("Buffer de PDF leído, tamaño:", dataBuffer.length);
                    
                    const pdfData = await pdf(dataBuffer);
                    const textContent = pdfData.text;
                    console.log("Texto extraído, longitud:", textContent?.length || 0);

                    if (textContent && textContent.trim().length > 10) {
                        console.log("Llamando a API de IA real para evaluación y extracción profunda...");
                        
                        // Ejecutamos evaluación y extracción en paralelo
                        const [responseIA, extractedData] = await Promise.all([
                            cvApiService.evaluateProfile(textContent),
                            cvApiService.extractStructuredData(textContent)
                        ]);
                        
                        if (responseIA && responseIA.result) {
                            const resultIA = responseIA.result;
                            console.log("IA: Análisis completado. Score:", resultIA.global_score);
                            updateData.cv_score = resultIA.global_score;
                            updateData.cv_evaluation = resultIA;
                            if (responseIA.document) updateData.cv_report_url = responseIA.document;
                        }

                        if (extractedData) {
                            console.log("IA: Datos extraídos:", extractedData);
                            // Solo sobreescribimos si el usuario no envió nada o si queremos automatizar al 100%
                            if (!updateData.profesion && extractedData.profesion) updateData.profesion = extractedData.profesion;
                            updateData.habilidades = extractedData.habilidades;
                            updateData.idiomas = extractedData.idiomas;
                            updateData.nivel_educativo = extractedData.nivel_educativo;
                        }
                    } else {
                        console.warn("El PDF no tiene suficiente texto para analizar.");
                    }
                }
            } catch (pdfError) {
                console.error("Error procesando PDF para IA:", pdfError);
            }
        }

        console.log("Actualizando trabajador ID:", trabajador.id);
        try {
            // Limpieza y validación de tipos antes de guardar
            if (updateData.cv_score) updateData.cv_score = parseInt(updateData.cv_score);
            
            await trabajador.update(updateData);
        } catch (dbError) {
            console.error("Error detallado de BD:", dbError);
            // Si el error es de restricción única, dar un mensaje más amigable
            if (dbError.name === 'SequelizeUniqueConstraintError') {
                throw new Error("La cédula ingresada ya pertenece a otro usuario registrado.");
            }
            throw new Error("Fallo en la base de datos: " + dbError.message);
        }
        
        // Refrescar la sesión de Passport para que req.user tenga los nuevos datos inmediatamente
        const userActualizado = await Trabajador.findByPk(trabajador.id);
        if (!userActualizado) throw new Error("Error al recuperar usuario actualizado");

        req.login(userActualizado, (err) => {
            if (err) {
                console.error("Error refrescando sesión:", err);
                // Si falla req.login no detenemos el flujo, solo avisamos
            }
            
            console.log("Trabajador actualizado y sesión refrescada");
            
            if (req.headers.accept && req.headers.accept.includes('application/json')) {
                return res.json({ 
                    success: true, 
                    message: 'Perfil completado correctamente y analizado por IA',
                    redirect: '/dashboard' 
                });
            }
            res.redirect('/dashboard');
        });
    } catch (error) {
        console.error("Error crítico al completar perfil:", error);
        res.status(500).json({ error: 'Error interno al completar perfil: ' + error.message });
    }
};

module.exports = { verPerfil, actualizarPerfil, eliminarCuenta, completarPerfil };
