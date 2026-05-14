const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const sequelize = require('./config/database');
const session = require('express-session');
const passport = require('./config/passport');
const { ensureProfileCompleted } = require('./middleware/profileMiddleware');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de EJS
const expressLayouts = require('express-ejs-layouts');
app.use(expressLayouts);
app.set('layout', 'layout');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Sesiones y Passport
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret_dev',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using HTTPS
}));
app.use(passport.initialize());
app.use(passport.session());

// Global template variables for auth
app.use((req, res, next) => {
    res.locals.user = req.user || null;
    next();
});

// Importar rutas de la API
const authRoutes = require('./routes/auth');
const trabajadorRoutes = require('./routes/trabajadores');
const empresaRoutes = require('./routes/empresas');
const ofertaRoutes = require('./routes/ofertas');
const postulacionRoutes = require('./routes/postulaciones');

// Usar rutas de la API
app.use('/api', authRoutes);
app.use('/api', trabajadorRoutes);
app.use('/api', empresaRoutes);
app.use('/api', ofertaRoutes);
app.use('/api', postulacionRoutes);

// Rutas de vistas (frontend)
app.get('/', (req, res) => res.render('index'));
app.get('/registro', (req, res) => res.render('registro'));
app.get('/login', (req, res) => res.render('login'));
app.get('/onboarding', (req, res) => res.render('onboarding'));
app.get('/completar-perfil', (req, res) => res.render('completar-perfil'));
app.get('/dashboard', ensureProfileCompleted, (req, res) => res.render('dashboard-trabajador'));
app.get('/dashboard-empresa', (req, res) => res.render('dashboard-empresa'));
app.get('/ofertas', ensureProfileCompleted, (req, res) => res.render('ofertas'));
app.get('/nueva-oferta', (req, res) => res.render('nueva-oferta'));
app.get('/ofertas/:id', (req, res) => res.render('detalle-oferta'));

// Middleware de errores
app.use(require('./middleware/errorHandler'));

// Sincronizar base de datos y arrancar servidor
sequelize.sync({ alter: true }).then(() => {
    app.listen(PORT, () => {
        console.log(` Servidor corriendo en http://localhost:${PORT}`);
    });
});
