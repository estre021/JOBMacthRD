const express = require('express');
const router = express.Router();
const passport = require('passport');
const { registrarTrabajador, registrarEmpresa, login } = require('../controllers/authController');
const { consultarRNC } = require('../controllers/dgiiController');

router.post('/registro/trabajador', registrarTrabajador);
router.post('/registro/empresa', registrarEmpresa);
router.post('/login', login);

router.get('/validar-rnc/:rnc', consultarRNC);

// Helper function to render a script that sets session in localStorage and redirects
const handleOAuthCallback = (req, res) => {
    const user = {
        id: req.user.id,
        tipo: 'trabajador',
        nombre: req.user.nombre,
        perfil_completado: req.user.perfil_completado || false
    };
    
    let redirectUrl = '/dashboard';
    
    if (req.user.perfil_completado) {
        if (req.user.quiz_completado) {
            redirectUrl = '/dashboard';
        } else {
            redirectUrl = '/onboarding';
        }
    } else {
        redirectUrl = '/completar-perfil';
    }

    res.send(`
        <script>
            localStorage.setItem('jobmatchrd_user', JSON.stringify(${JSON.stringify(user)}));
            window.location.href = '${redirectUrl}';
        </script>
    `);
};

// Mock OAuth Flow para pruebas (sin credenciales reales)
const Trabajador = require('../models/Trabajador');

const mockOAuthCallback = async (req, res, provider) => {
    try {
        const mockEmail = req.body.email;
        if (!mockEmail) {
            return res.send(`<script>alert("El correo es obligatorio."); window.history.back();</script>`);
        }

        // Extraer el nombre antes del @ para hacerlo más personal
        const nombreExtraido = mockEmail.split('@')[0];
        const nombreFormateado = nombreExtraido.charAt(0).toUpperCase() + nombreExtraido.slice(1);

        let user = await Trabajador.findOne({ where: { email: mockEmail } });
        
        if (!user) {
            user = await Trabajador.create({
                nombre: nombreFormateado,
                email: mockEmail,
                cedula: null,
                telefono: null,
                profesion: null,
                [`${provider}Id`]: `mock_${provider}_${mockEmail}`, // Make it unique per email
                quiz_completado: false,
                perfil_completado: false
            });
        }

        // Iniciar sesión real en Passport
        req.login(user, (err) => {
            if (err) {
                console.error("Error al iniciar sesión en mock OAuth:", err);
                return res.send(`<script>alert("Error al iniciar sesión."); window.location.href='/login';</script>`);
            }
            return handleOAuthCallback(req, res);
        });
    } catch (error) {
        console.error("Error en Mock OAuth:", error);
        res.send(`<script>alert("Error de BD: ${error.message}"); window.location.href='/login';</script>`);
    }
};

// Google Auth (Mock)
router.get('/auth/google', (req, res) => res.render('mock-oauth', { layout: false, provider: 'google' }));
router.post('/auth/google/callback', (req, res) => mockOAuthCallback(req, res, 'google'));

// GitHub Auth (Mock)
router.get('/auth/github', (req, res) => res.render('mock-oauth', { layout: false, provider: 'github' }));
router.post('/auth/github/callback', (req, res) => mockOAuthCallback(req, res, 'github'));

// LinkedIn Auth (Mock)
router.get('/auth/linkedin', (req, res) => res.render('mock-oauth', { layout: false, provider: 'linkedin' }));
router.post('/auth/linkedin/callback', (req, res) => mockOAuthCallback(req, res, 'linkedin'));

module.exports = router;
