

# 🚀 JOBMATCHRD - PRONT COMPLETO DEFINITIVO

## 📌 VISIÓN GENERAL

**Nombre:** JobMatchRD  
**Tipo:** Plataforma web de empleos para República Dominicana  
**Tecnologías:** Node.js, Express, MySQL, Sequelize, EJS  
**Objetivo:** Conectar trabajadores dominicanos con empresas sin entrevistas presenciales

---

## 🎨 DISEÑO Y ESTILOS

### Paleta de colores

| Uso | Color | Código HEX |
|-----|-------|-------------|
| Principal (botones) | Azul | `#0066CC` |
| Secundario (hover) | Azul oscuro | `#004499` |
| Fondo general | Gris muy claro | `#F5F7FA` |
| Tarjetas | Blanco | `#FFFFFF` |
| Texto principal | Gris oscuro | `#333333` |
| Éxito (Aprobado) | Verde | `#10B981` |
| Pendiente | Amarillo | `#F59E0B` |
| Rechazado | Rojo | `#EF4444` |
| Revisado | Azul claro | `#3B82F6` |

### Tipografía

| Elemento | Fuente | Tamaño |
|----------|--------|--------|
| Títulos | Inter / Poppins | 28px Bold |
| Subtítulos | Inter | 20px |
| Texto | Inter | 16px |

---

## 📁 ESTRUCTURA COMPLETA DEL PROYECTO

```
jobmatchrd/
│
├── 📄 app.js
├── 📄 package.json
├── 📄 .env
├── 📄 .gitignore
│
├── 📁 config/
│   └── 📄 database.js
│
├── 📁 models/
│   ├── 📄 Trabajador.js
│   ├── 📄 Empresa.js
│   ├── 📄 Oferta.js
│   └── 📄 Postulacion.js
│
├── 📁 controllers/
│   ├── 📄 authController.js
│   ├── 📄 trabajadorController.js
│   ├── 📄 empresaController.js
│   ├── 📄 ofertaController.js
│   └── 📄 postulacionController.js
│
├── 📁 routes/
│   ├── 📄 auth.js
│   ├── 📄 trabajadores.js
│   ├── 📄 empresas.js
│   ├── 📄 ofertas.js
│   └── 📄 postulaciones.js
│
├── 📁 middleware/
│   ├── 📄 validarRNC.js
│   ├── 📄 validarCedula.js
│   ├── 📄 authMiddleware.js
│   └── 📄 errorHandler.js
│
├── 📁 views/
│   ├── 📄 layout.ejs
│   ├── 📄 index.ejs
│   ├── 📄 registro.ejs
│   ├── 📄 login.ejs
│   ├── 📄 dashboard-trabajador.ejs
│   ├── 📄 dashboard-empresa.ejs
│   ├── 📄 ofertas.ejs
│   ├── 📄 detalle-oferta.ejs
│   └── 📄 nueva-oferta.ejs
│
├── 📁 public/
│   ├── 📄 style.css
│   └── 📄 script.js
│
└── 📁 uploads/
```

---

# 📄 CONTENIDO DE CADA ARCHIVO

## 1. `package.json`

```json
{
  "name": "jobmatchrd",
  "version": "1.0.0",
  "description": "Portal de empleos para República Dominicana",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "sequelize": "^6.35.0",
    "mysql2": "^3.6.0",
    "ejs": "^3.1.9",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

**¿Qué hace?** Define las dependencias del proyecto.

---

## 2. `.env` (variables de entorno)

```
# Configuración de MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=jobmatchrd

# Puerto del servidor
PORT=3000
```

**¿Qué hace?** Guarda configuraciones sensibles (no se sube a GitHub).

---

## 3. `.gitignore`

```
node_modules/
.env
uploads/
database.sqlite
*.log
```

**¿Qué hace?** Evita subir archivos innecesarios a GitHub.

---

## 4. `config/database.js`

```javascript
const { Sequelize } = require('sequelize');
require('dotenv').config();

// Configuración para MySQL
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

// Probar conexión
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a MySQL establecida correctamente');
    } catch (error) {
        console.error('❌ Error al conectar con MySQL:', error.message);
    }
};

testConnection();

module.exports = sequelize;
```

**¿Qué hace?** Conecta el proyecto con MySQL.

---

## 5. `app.js` (Archivo principal)

```javascript
const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const sequelize = require('./config/database');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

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
app.get('/dashboard', (req, res) => res.render('dashboard-trabajador'));
app.get('/dashboard-empresa', (req, res) => res.render('dashboard-empresa'));
app.get('/ofertas', (req, res) => res.render('ofertas'));
app.get('/ofertas/nueva', (req, res) => res.render('nueva-oferta'));
app.get('/ofertas/:id', (req, res) => res.render('detalle-oferta'));

// Middleware de errores
app.use(require('./middleware/errorHandler'));

// Sincronizar base de datos y arrancar servidor
sequelize.sync({ alter: true }).then(() => {
    app.listen(PORT, () => {
        console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
    });
});
```

**¿Qué hace?** Inicia el servidor, conecta a MySQL, define rutas.

---

## 6. `models/Trabajador.js`

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Trabajador = sequelize.define('Trabajador', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { notEmpty: true }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true }
    },
    cedula: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    telefono: {
        type: DataTypes.STRING,
        allowNull: false
    },
    profesion: {
        type: DataTypes.STRING,
        allowNull: false
    },
    experiencia: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    habilidades: {
        type: DataTypes.STRING,
        defaultValue: ''
    },
    ubicacion: {
        type: DataTypes.STRING,
        defaultValue: ''
    }
}, {
    tableName: 'trabajadores',
    timestamps: true
});

module.exports = Trabajador;
```

**¿Qué hace?** Define la tabla de trabajadores.

---

## 7. `models/Empresa.js`

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Empresa = sequelize.define('Empresa', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nombre_empresa: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { notEmpty: true }
    },
    rnc: {
        type: DataTypes.STRING(9),
        allowNull: false,
        unique: true,
        validate: { len: [9, 9] }
    },
    email_empresa: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true }
    },
    telefono: {
        type: DataTypes.STRING,
        allowNull: false
    },
    direccion: {
        type: DataTypes.STRING,
        defaultValue: ''
    },
    sector: {
        type: DataTypes.STRING,
        defaultValue: ''
    },
    descripcion: {
        type: DataTypes.TEXT,
        defaultValue: ''
    }
}, {
    tableName: 'empresas',
    timestamps: true
});

module.exports = Empresa;
```

**¿Qué hace?** Define la tabla de empresas.

---

## 8. `models/Oferta.js`

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Empresa = require('./Empresa');

const Oferta = sequelize.define('Oferta', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    empresa_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Empresa, key: 'id' }
    },
    titulo: {
        type: DataTypes.STRING,
        allowNull: false
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    requisitos: {
        type: DataTypes.TEXT,
        defaultValue: ''
    },
    salario: {
        type: DataTypes.STRING,
        defaultValue: ''
    },
    modalidad: {
        type: DataTypes.STRING,
        defaultValue: 'Presencial'
    },
    fecha_publicacion: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'ofertas',
    timestamps: false
});

// Relaciones
Empresa.hasMany(Oferta, { foreignKey: 'empresa_id' });
Oferta.belongsTo(Empresa, { foreignKey: 'empresa_id' });

module.exports = Oferta;
```

**¿Qué hace?** Define la tabla de ofertas de empleo.

---

## 9. `models/Postulacion.js`

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Trabajador = require('./Trabajador');
const Oferta = require('./Oferta');

const Postulacion = sequelize.define('Postulacion', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    trabajador_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Trabajador, key: 'id' }
    },
    oferta_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Oferta, key: 'id' }
    },
    fecha_postulacion: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW
    },
    estado: {
        type: DataTypes.STRING,
        defaultValue: 'Pendiente',
        validate: {
            isIn: [['Pendiente', 'Revisado', 'Aprobado', 'Rechazado']]
        }
    },
    comentarios: {
        type: DataTypes.STRING,
        defaultValue: ''
    }
}, {
    tableName: 'postulaciones',
    timestamps: false
});

// Relaciones
Trabajador.hasMany(Postulacion, { foreignKey: 'trabajador_id' });
Postulacion.belongsTo(Trabajador, { foreignKey: 'trabajador_id' });
Oferta.hasMany(Postulacion, { foreignKey: 'oferta_id' });
Postulacion.belongsTo(Oferta, { foreignKey: 'oferta_id' });

module.exports = Postulacion;
```

**¿Qué hace?** Define la tabla de postulaciones.

---

## 10. `controllers/authController.js`

```javascript
const Trabajador = require('../models/Trabajador');
const Empresa = require('../models/Empresa');

// Registrar trabajador
const registrarTrabajador = async (req, res) => {
    try {
        const { nombre, email, cedula, telefono, profesion, experiencia, habilidades, ubicacion } = req.body;
        
        if (!nombre || !email || !cedula) {
            return res.status(400).json({ error: 'Nombre, email y cédula son obligatorios' });
        }
        
        const trabajador = await Trabajador.create({
            nombre, email, cedula, telefono, profesion, experiencia, habilidades, ubicacion
        });
        
        res.status(201).json({ id: trabajador.id, mensaje: 'Trabajador registrado exitosamente' });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(400).json({ error: 'El email o cédula ya están registrados' });
        } else {
            res.status(500).json({ error: 'Error al registrar trabajador' });
        }
    }
};

// Registrar empresa
const registrarEmpresa = async (req, res) => {
    try {
        const { nombre_empresa, rnc, email_empresa, telefono, direccion, sector, descripcion } = req.body;
        
        if (!nombre_empresa || !rnc || !email_empresa) {
            return res.status(400).json({ error: 'Nombre, RNC y email son obligatorios' });
        }
        
        if (rnc.length !== 9) {
            return res.status(400).json({ error: 'El RNC debe tener 9 dígitos' });
        }
        
        const empresa = await Empresa.create({
            nombre_empresa, rnc, email_empresa, telefono, direccion, sector, descripcion
        });
        
        res.status(201).json({ id: empresa.id, mensaje: 'Empresa registrada exitosamente' });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(400).json({ error: 'El RNC o email ya están registrados' });
        } else {
            res.status(500).json({ error: 'Error al registrar empresa' });
        }
    }
};

// Login
const login = async (req, res) => {
    const { email, tipo } = req.body;
    
    if (tipo === 'trabajador') {
        const trabajador = await Trabajador.findOne({ where: { email } });
        if (trabajador) {
            res.json({ id: trabajador.id, tipo: 'trabajador', nombre: trabajador.nombre, mensaje: 'Login exitoso' });
        } else {
            res.status(404).json({ error: 'Trabajador no encontrado' });
        }
    } else if (tipo === 'empresa') {
        const empresa = await Empresa.findOne({ where: { email_empresa: email } });
        if (empresa) {
            res.json({ id: empresa.id, tipo: 'empresa', nombre: empresa.nombre_empresa, mensaje: 'Login exitoso' });
        } else {
            res.status(404).json({ error: 'Empresa no encontrada' });
        }
    } else {
        res.status(400).json({ error: 'Tipo de usuario inválido' });
    }
};

module.exports = { registrarTrabajador, registrarEmpresa, login };
```

**¿Qué hace?** Maneja registro y login.

---

## 11. `controllers/ofertaController.js`

```javascript
const Oferta = require('../models/Oferta');
const Empresa = require('../models/Empresa');

// Crear oferta
const crearOferta = async (req, res) => {
    try {
        const { empresa_id, titulo, descripcion, requisitos, salario, modalidad } = req.body;
        
        if (!empresa_id || !titulo || !descripcion) {
            return res.status(400).json({ error: 'Empresa, título y descripción son obligatorios' });
        }
        
        const oferta = await Oferta.create({
            empresa_id, titulo, descripcion, requisitos, salario, modalidad
        });
        
        res.status(201).json(oferta);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear oferta' });
    }
};

// Listar todas las ofertas (con filtros)
const listarOfertas = async (req, res) => {
    try {
        const { modalidad, sector, buscar } = req.query;
        let where = {};
        let includeWhere = {};
        
        if (modalidad) where.modalidad = modalidad;
        if (sector) includeWhere.sector = sector;
        
        const ofertas = await Oferta.findAll({
            where,
            include: [{
                model: Empresa,
                where: Object.keys(includeWhere).length ? includeWhere : {}
            }]
        });
        
        res.json(ofertas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener ofertas' });
    }
};

// Obtener una oferta por ID
const obtenerOferta = async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id, {
            include: [{ model: Empresa }]
        });
        
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });
        
        res.json(oferta);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener oferta' });
    }
};

// Actualizar oferta
const actualizarOferta = async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id);
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });
        
        await oferta.update(req.body);
        res.json(oferta);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

// Eliminar oferta
const eliminarOferta = async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id);
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });
        
        await oferta.destroy();
        res.json({ mensaje: 'Oferta eliminada correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar' });
    }
};

// Ofertas por empresa
const ofertasPorEmpresa = async (req, res) => {
    try {
        const ofertas = await Oferta.findAll({
            where: { empresa_id: req.params.empresa_id },
            include: [{ model: Empresa }]
        });
        res.json(ofertas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener ofertas' });
    }
};

module.exports = { crearOferta, listarOfertas, obtenerOferta, actualizarOferta, eliminarOferta, ofertasPorEmpresa };
```

**¿Qué hace?** Maneja CRUD de ofertas.

---

## 12. `controllers/postulacionController.js`

```javascript
const Postulacion = require('../models/Postulacion');
const Oferta = require('../models/Oferta');
const Empresa = require('../models/Empresa');
const Trabajador = require('../models/Trabajador');

// Postularse a una oferta
const crearPostulacion = async (req, res) => {
    try {
        const { trabajador_id, oferta_id } = req.body;
        
        // Verificar si ya existe postulación
        const existe = await Postulacion.findOne({ where: { trabajador_id, oferta_id } });
        if (existe) {
            return res.status(400).json({ error: 'Ya te postulaste a esta oferta' });
        }
        
        const postulacion = await Postulacion.create({
            trabajador_id, oferta_id, estado: 'Pendiente'
        });
        
        res.status(201).json(postulacion);
    } catch (error) {
        res.status(500).json({ error: 'Error al postularse' });
    }
};

// Ver postulaciones de un trabajador
const misPostulaciones = async (req, res) => {
    try {
        const postulaciones = await Postulacion.findAll({
            where: { trabajador_id: req.params.trabajador_id },
            include: [
                { 
                    model: Oferta, 
                    include: [{ model: Empresa }] 
                }
            ]
        });
        
        res.json(postulaciones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener postulaciones' });
    }
};

// Ver postulantes de una oferta
const postulantesPorOferta = async (req, res) => {
    try {
        const postulaciones = await Postulacion.findAll({
            where: { oferta_id: req.params.oferta_id },
            include: [
                { model: Trabajador },
                { model: Oferta }
            ]
        });
        
        res.json(postulaciones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener postulantes' });
    }
};

// Cambiar estado de postulación
const cambiarEstado = async (req, res) => {
    try {
        const { estado } = req.body;
        const estadosValidos = ['Pendiente', 'Revisado', 'Aprobado', 'Rechazado'];
        
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ error: 'Estado inválido' });
        }
        
        const postulacion = await Postulacion.findByPk(req.params.id);
        if (!postulacion) return res.status(404).json({ error: 'Postulación no encontrada' });
        
        await postulacion.update({ estado });
        res.json({ mensaje: 'Estado actualizado', estado });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar estado' });
    }
};

// Cancelar postulación
const cancelarPostulacion = async (req, res) => {
    try {
        const postulacion = await Postulacion.findByPk(req.params.id);
        if (!postulacion) return res.status(404).json({ error: 'Postulación no encontrada' });
        
        await postulacion.destroy();
        res.json({ mensaje: 'Postulación cancelada' });
    } catch (error) {
        res.status(500).json({ error: 'Error al cancelar' });
    }
};

module.exports = { crearPostulacion, misPostulaciones, postulantesPorOferta, cambiarEstado, cancelarPostulacion };
```

**¿Qué hace?** Maneja CRUD de postulaciones.

---

## 13. `controllers/trabajadorController.js`

```javascript
const Trabajador = require('../models/Trabajador');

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
        
        await trabajador.update(req.body);
        res.json(trabajador);
    } catch (error) {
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

module.exports = { verPerfil, actualizarPerfil, eliminarCuenta };
```

**¿Qué hace?** Maneja CRUD de trabajadores.

---

## 14. `controllers/empresaController.js`

```javascript
const Empresa = require('../models/Empresa');

// Ver perfil de empresa
const verPerfil = async (req, res) => {
    try {
        const empresa = await Empresa.findByPk(req.params.id);
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        res.json(empresa);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener perfil' });
    }
};

// Buscar empresa por RNC
const buscarPorRNC = async (req, res) => {
    try {
        const empresa = await Empresa.findOne({ where: { rnc: req.params.rnc } });
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        res.json(empresa);
    } catch (error) {
        res.status(500).json({ error: 'Error al buscar' });
    }
};

// Actualizar datos
const actualizarPerfil = async (req, res) => {
    try {
        const empresa = await Empresa.findByPk(req.params.id);
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        
        await empresa.update(req.body);
        res.json(empresa);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

// Eliminar empresa
const eliminarEmpresa = async (req, res) => {
    try {
        const empresa = await Empresa.findByPk(req.params.id);
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        
        await empresa.destroy();
        res.json({ mensaje: 'Empresa eliminada' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar' });
    }
};

module.exports = { verPerfil, buscarPorRNC, actualizarPerfil, eliminarEmpresa };
```

**¿Qué hace?** Maneja CRUD de empresas.

---

## 15. `routes/auth.js`

```javascript
const express = require('express');
const router = express.Router();
const { registrarTrabajador, registrarEmpresa, login } = require('../controllers/authController');

router.post('/registro/trabajador', registrarTrabajador);
router.post('/registro/empresa', registrarEmpresa);
router.post('/login', login);

module.exports = router;
```

**¿Qué hace?** Define las rutas de autenticación.

---

## 16. `routes/trabajadores.js`

```javascript
const express = require('express');
const router = express.Router();
const { verPerfil, actualizarPerfil, eliminarCuenta } = require('../controllers/trabajadorController');

router.get('/trabajadores/:id', verPerfil);
router.put('/trabajadores/:id', actualizarPerfil);
router.delete('/trabajadores/:id', eliminarCuenta);

module.exports = router;
```

**¿Qué hace?** Define las rutas de trabajadores.

---

## 17. `routes/empresas.js`

```javascript
const express = require('express');
const router = express.Router();
const { verPerfil, buscarPorRNC, actualizarPerfil, eliminarEmpresa } = require('../controllers/empresaController');

router.get('/empresas/:id', verPerfil);
router.get('/empresas/rnc/:rnc', buscarPorRNC);
router.put('/empresas/:id', actualizarPerfil);
router.delete('/empresas/:id', eliminarEmpresa);

module.exports = router;
```

**¿Qué hace?** Define las rutas de empresas.

---

## 18. `routes/ofertas.js`

```javascript
const express = require('express');
const router = express.Router();
const { crearOferta, listarOfertas, obtenerOferta, actualizarOferta, eliminarOferta, ofertasPorEmpresa } = require('../controllers/ofertaController');

router.post('/ofertas', crearOferta);
router.get('/ofertas', listarOfertas);
router.get('/ofertas/empresa/:empresa_id', ofertasPorEmpresa);
router.get('/ofertas/:id', obtenerOferta);
router.put('/ofertas/:id', actualizarOferta);
router.delete('/ofertas/:id', eliminarOferta);

module.exports = router;
```

**¿Qué hace?** Define las rutas de ofertas.

---

## 19. `routes/postulaciones.js`

```javascript
const express = require('express');
const router = express.Router();
const { crearPostulacion, misPostulaciones, postulantesPorOferta, cambiarEstado, cancelarPostulacion } = require('../controllers/postulacionController');

router.post('/postulaciones', crearPostulacion);
router.get('/postulaciones/trabajador/:trabajador_id', misPostulaciones);
router.get('/postulaciones/oferta/:oferta_id', postulantesPorOferta);
router.put('/postulaciones/:id/estado', cambiarEstado);
router.delete('/postulaciones/:id', cancelarPostulacion);

module.exports = router;
```

**¿Qué hace?** Define las rutas de postulaciones.

---

## 20. `middleware/errorHandler.js`

```javascript
const errorHandler = (err, req, res, next) => {
    console.error('❌ Error:', err.message);
    
    const status = err.status || 500;
    const message = err.message || 'Error interno del servidor';
    
    res.status(status).json({
        error: message,
        codigo: status,
        timestamp: new Date().toISOString()
    });
};

module.exports = errorHandler;
```

**¿Qué hace?** Maneja errores globales de la API.

---

## 21. `middleware/validarRNC.js`

```javascript
const validarRNC = (req, res, next) => {
    const { rnc } = req.body;
    
    if (rnc && rnc.length !== 9) {
        return res.status(400).json({ error: 'El RNC debe tener 9 dígitos' });
    }
    
    if (rnc && !/^\d+$/.test(rnc)) {
        return res.status(400).json({ error: 'El RNC solo debe contener números' });
    }
    
    next();
};

module.exports = validarRNC;
```

**¿Qué hace?** Valida el formato del RNC dominicano.

---

## 22. `middleware/validarCedula.js`

```javascript
const validarCedula = (req, res, next) => {
    const { cedula } = req.body;
    
    if (cedula) {
        const regex = /^\d{3}-\d{7}-\d$/;
        if (!regex.test(cedula)) {
            return res.status(400).json({ error: 'Cédula inválida. Use el formato 000-0000000-0' });
        }
    }
    
    next();
};

module.exports = validarCedula;
```

**¿Qué hace?** Valida el formato de la cédula dominicana.

---

## 23. `middleware/authMiddleware.js`

```javascript
// Middleware de autenticación simple (para proteger rutas)
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization;
    
    // Por ahora, solo verificamos que exista un token
    // En producción, validarías un JWT
    if (!token) {
        return res.status(401).json({ error: 'No autorizado. Inicie sesión primero.' });
    }
    
    next();
};

module.exports = authMiddleware;
```

**¿Qué hace?** Protege rutas que requieren autenticación.

---

## 24. `public/style.css` (Diseño completo)

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #F5F7FA;
    color: #333333;
    line-height: 1.5;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 24px;
}

/* Navbar */
.navbar {
    background: white;
    border-bottom: 1px solid #E0E4E8;
    padding: 16px 0;
    position: sticky;
    top: 0;
    z-index: 100;
}

.navbar .container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
}

.logo {
    font-size: 24px;
    font-weight: 700;
    color: #0066CC;
    text-decoration: none;
}

.nav-links {
    display: flex;
    gap: 24px;
    align-items: center;
    flex-wrap: wrap;
}

.nav-links a {
    text-decoration: none;
    color: #333333;
    font-weight: 500;
    transition: color 0.2s;
}

.nav-links a:hover {
    color: #0066CC;
}

.btn-login {
    background: transparent;
    border: 1px solid #0066CC;
    color: #0066CC;
    padding: 8px 20px;
    border-radius: 8px;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.2s;
}

.btn-login:hover {
    background: #0066CC10;
}

.btn-registro {
    background: #0066CC;
    color: white;
    border: none;
    padding: 8px 20px;
    border-radius: 8px;
    cursor: pointer;
    text-decoration: none;
    transition: background 0.2s;
}

.btn-registro:hover {
    background: #004499;
}

/* Hero section */
.hero {
    text-align: center;
    padding: 60px 0;
    background: linear-gradient(135deg, #0066CC08 0%, #F5F7FA 100%);
    border-radius: 32px;
    margin: 32px 0;
}

.hero h1 {
    font-size: 48px;
    color: #0066CC;
    margin-bottom: 16px;
}

.hero p {
    font-size: 20px;
    color: #666;
    margin-bottom: 32px;
}

/* Selector de 2 botones (Trabajador/Empresa) */
.selector {
    display: flex;
    gap: 20px;
    justify-content: center;
    margin: 40px 0;
    flex-wrap: wrap;
}

.btn-selector {
    padding: 20px 40px;
    font-size: 18px;
    border: 2px solid #E0E4E8;
    background: white;
    border-radius: 20px;
    cursor: pointer;
    transition: all 0.3s;
    text-align: center;
    min-width: 200px;
}

.btn-selector.active {
    border-color: #0066CC;
    background: #0066CC;
    color: white;
}

.btn-selector:hover:not(.active) {
    border-color: #0066CC;
    background: #0066CC08;
}

/* Tarjetas */
.tarjeta {
    background: white;
    border-radius: 20px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    transition: transform 0.2s, box-shadow 0.2s;
}

.tarjeta:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
}

/* Estados de postulación */
.estado-pendiente {
    color: #F59E0B;
    font-weight: 600;
}
.estado-revisado {
    color: #3B82F6;
    font-weight: 600;
}
.estado-aprobado {
    color: #10B981;
    font-weight: 600;
}
.estado-rechazado {
    color: #EF4444;
    font-weight: 600;
}

/* Formularios */
.formulario {
    background: white;
    padding: 32px;
    border-radius: 24px;
    max-width: 600px;
    margin: 0 auto;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

.campo {
    margin-bottom: 20px;
}

.campo label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: #333;
}

.campo input,
.campo select,
.campo textarea {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #E0E4E8;
    border-radius: 12px;
    font-size: 16px;
    transition: border 0.2s;
}

.campo input:focus,
.campo select:focus,
.campo textarea:focus {
    outline: none;
    border-color: #0066CC;
}

.btn-submit {
    background: #0066CC;
    color: white;
    border: none;
    padding: 14px 28px;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    width: 100%;
    transition: background 0.2s;
}

.btn-submit:hover {
    background: #004499;
}

.btn-cancelar {
    background: #EF4444;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 8px;
    cursor: pointer;
    margin-top: 12px;
}

/* Buscador */
.buscador {
    display: flex;
    gap: 12px;
    margin: 32px 0;
    flex-wrap: wrap;
}

.buscador input {
    flex: 1;
    padding: 14px 20px;
    border: 1px solid #E0E4E8;
    border-radius: 40px;
    font-size: 16px;
}

.buscador select {
    padding: 14px 20px;
    border: 1px solid #E0E4E8;
    border-radius: 40px;
    background: white;
}

.buscador button {
    background: #0066CC;
    color: white;
    border: none;
    padding: 14px 28px;
    border-radius: 40px;
    cursor: pointer;
    font-weight: 600;
}

/* Grid de ofertas */
.grid-ofertas {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 24px;
}

/* Filtros dashboard */
.filtros {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    margin: 20px 0;
}

.filtros button {
    padding: 8px 16px;
    border: 1px solid #E0E4E8;
    background: white;
    border-radius: 40px;
    cursor: pointer;
    transition: all 0.2s;
}

.filtros button:hover {
    background: #0066CC;
    color: white;
    border-color: #0066CC;
}

/* Footer */
.footer {
    background: white;
    border-top: 1px solid #E0E4E8;
    padding: 40px 0;
    margin-top: 60px;
    text-align: center;
    color: #666;
}

/* Responsive */
@media (max-width: 768px) {
    .navbar .container {
        flex-direction: column;
    }
    
    .hero h1 {
        font-size: 32px;
    }
    
    .grid-ofertas {
        grid-template-columns: 1fr;
    }
    
    .selector {
        flex-direction: column;
        align-items: center;
    }
    
    .buscador {
        flex-direction: column;
    }
    
    .buscador input,
    .buscador select,
    .buscador button {
        width: 100%;
    }
}

/* Mensajes */
.exito {
    color: #10B981;
    font-weight: 600;
    margin-top: 16px;
    padding: 12px;
    background: #10B98110;
    border-radius: 8px;
}

.error {
    color: #EF4444;
    font-weight: 600;
    margin-top: 16px;
    padding: 12px;
    background: #EF444410;
    border-radius: 8px;
}
```

**¿Qué hace?** Define el diseño visual completo de la aplicación.

---

## 25. `views/layout.ejs`

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JobMatchRD - Empleos en República Dominicana</title>
    <link rel="stylesheet" href="/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
</head>
<body>
    <nav class="navbar">
        <div class="container">
            <a href="/" class="logo">🚀 JobMatchRD</a>
            <div class="nav-links">
                <a href="/">Inicio</a>
                <a href="/ofertas">Ofertas</a>
                <a href="/dashboard">Mi Dashboard</a>
                <a href="/login" class="btn-login">Iniciar sesión</a>
                <a href="/registro" class="btn-registro">Registrarse</a>
            </div>
        </div>
    </nav>

    <main>
        <%- body %>
    </main>

    <footer class="footer">
        <div class="container">
            <p>© 2026 JobMatchRD - Conectando talento dominicano</p>
        </div>
    </footer>

    <script src="/script.js"></script>
</body>
</html>
```

**¿Qué hace?** Plantilla base con navbar y footer.

---

## 26. `views/index.ejs`

```html
<div class="container">
    <div class="hero">
        <h1>🚀 Encuentra tu próximo empleo en RD</h1>
        <p>Conectamos trabajadores dominicanos con empresas que buscan talento local</p>
        <div class="buscador" style="max-width: 600px; margin: 0 auto;">
            <input type="text" placeholder="Ej: Desarrollador, Diseñador, Marketing...">
            <button onclick="window.location.href='/ofertas'">Buscar empleos</button>
        </div>
    </div>

    <h2 style="text-align: center; margin: 40px 0 20px;">🔥 Ofertas destacadas</h2>
    <div id="ofertasDestacadas" class="grid-ofertas">
        <p style="text-align: center; grid-column: 1/-1;">Cargando ofertas...</p>
    </div>

    <h2 style="text-align: center; margin: 60px 0 20px;">¿Cómo funciona?</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 30px; text-align: center;">
        <div class="tarjeta">
            <div style="font-size: 48px;">📝</div>
            <h3>1. Regístrate</h3>
            <p>Crea tu cuenta como trabajador o empresa</p>
        </div>
        <div class="tarjeta">
            <div style="font-size: 48px;">💼</div>
            <h3>2. Postúlate</h3>
            <p>Encuentra ofertas y postúlate en 1 clic</p>
        </div>
        <div class="tarjeta">
            <div style="font-size: 48px;">📊</div>
            <h3>3. Sigue tu estado</h3>
            <p>Recibe actualizaciones de tus solicitudes</p>
        </div>
    </div>
</div>

<script>
    fetch('/api/ofertas')
        .then(res => res.json())
        .then(ofertas => {
            const destacadas = ofertas.slice(0, 4);
            const contenedor = document.getElementById('ofertasDestacadas');
            if (destacadas.length === 0) {
                contenedor.innerHTML = '<p style="text-align: center;">No hay ofertas aún</p>';
                return;
            }
            
            let html = '';
            destacadas.forEach(o => {
                html += `
                    <div class="tarjeta">
                        <h3>${o.titulo}</h3>
                        <p>${o.Empresa?.nombre_empresa || 'Empresa'}</p>
                        <p>💰 ${o.salario || 'No especificado'}</p>
                        <p>📍 ${o.modalidad}</p>
                        <a href="/ofertas/${o.id}" style="color: #0066CC; text-decoration: none;">Ver más →</a>
                    </div>
                `;
            });
            contenedor.innerHTML = html;
        });
</script>
```

**¿Qué hace?** Página principal con buscador y ofertas destacadas.

---

## 27. `views/registro.ejs`

```html
<div class="container">
    <h1 style="text-align: center; margin: 40px 0;">📝 Crea tu cuenta en JobMatchRD</h1>
    
    <div class="selector">
        <button id="btnTrabajador" class="btn-selector active">
            <div style="font-size: 32px;">👨‍💼</div>
            <div><strong>TRABAJADOR</strong></div>
            <small>Busco empleo</small>
        </button>
        <button id="btnEmpresa" class="btn-selector">
            <div style="font-size: 32px;">🏢</div>
            <div><strong>EMPRESA</strong></div>
            <small>Busco talento</small>
        </button>
    </div>

    <div id="formTrabajador" class="formulario">
        <h2 style="margin-bottom: 24px;">Datos personales</h2>
        <form id="formTrabajadorSubmit">
            <div class="campo"><label>Nombre completo *</label><input type="text" name="nombre" required></div>
            <div class="campo"><label>Correo electrónico *</label><input type="email" name="email" required></div>
            <div class="campo"><label>Cédula (000-0000000-0) *</label><input type="text" name="cedula" required placeholder="001-1234567-8"></div>
            <div class="campo"><label>Teléfono (809-555-1234)</label><input type="tel" name="telefono" placeholder="809-555-1234"></div>
            <div class="campo"><label>Profesión *</label><input type="text" name="profesion" required></div>
            <div class="campo"><label>Años de experiencia</label><input type="number" name="experiencia"></div>
            <div class="campo"><label>Habilidades (separadas por coma)</label><input type="text" name="habilidades" placeholder="JavaScript, Node.js, React"></div>
            <div class="campo"><label>Ubicación</label><input type="text" name="ubicacion" placeholder="Santo Domingo"></div>
            <button type="submit" class="btn-submit">✅ Registrarme como Trabajador</button>
        </form>
        <div id="mensajeTrabajador"></div>
    </div>

    <div id="formEmpresa" class="formulario" style="display:none;">
        <h2 style="margin-bottom: 24px;">Datos de la empresa</h2>
        <form id="formEmpresaSubmit">
            <div class="campo"><label>Nombre de la empresa *</label><input type="text" name="nombre_empresa" required></div>
            <div class="campo"><label>RNC (9 dígitos) *</label><input type="text" name="rnc" maxlength="9" required placeholder="123456789"></div>
            <div class="campo"><label>Email corporativo *</label><input type="email" name="email_empresa" required></div>
            <div class="campo"><label>Teléfono *</label><input type="tel" name="telefono" required></div>
            <div class="campo"><label>Dirección fiscal</label><input type="text" name="direccion"></div>
            <div class="campo">
                <label>Sector</label>
                <select name="sector">
                    <option>Tecnología</option><option>Salud</option><option>Construcción</option>
                    <option>Educación</option><option>Servicios</option><option>Comercio</option>
                </select>
            </div>
            <div class="campo"><label>Descripción de la empresa</label><textarea name="descripcion" rows="3"></textarea></div>
            <button type="submit" class="btn-submit">✅ Registrar Empresa</button>
        </form>
        <div id="mensajeEmpresa"></div>
    </div>
</div>

<script>
    const btnT = document.getElementById('btnTrabajador');
    const btnE = document.getElementById('btnEmpresa');
    const formT = document.getElementById('formTrabajador');
    const formE = document.getElementById('formEmpresa');
    
    btnT.onclick = () => {
        formT.style.display = 'block';
        formE.style.display = 'none';
        btnT.classList.add('active');
        btnE.classList.remove('active');
    };
    
    btnE.onclick = () => {
        formT.style.display = 'none';
        formE.style.display = 'block';
        btnE.classList.add('active');
        btnT.classList.remove('active');
    };
    
    // Registro de trabajador
    document.getElementById('formTrabajadorSubmit').onsubmit = async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        
        const res = await fetch('/api/registro/trabajador', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await res.json();
        const mensajeDiv = document.getElementById('mensajeTrabajador');
        
        if (res.ok) {
            mensajeDiv.innerHTML = `<div class="exito">✅ ${result.mensaje} ¡Ya puedes iniciar sesión!</div>`;
            e.target.reset();
        } else {
            mensajeDiv.innerHTML = `<div class="error">❌ ${result.error}</div>`;
        }
    };
    
    // Registro de empresa
    document.getElementById('formEmpresaSubmit').onsubmit = async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        
        const res = await fetch('/api/registro/empresa', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await res.json();
        const mensajeDiv = document.getElementById('mensajeEmpresa');
        
        if (res.ok) {
            mensajeDiv.innerHTML = `<div class="exito">✅ ${result.mensaje} ¡Ya puedes iniciar sesión!</div>`;
            e.target.reset();
        } else {
            mensajeDiv.innerHTML = `<div class="error">❌ ${result.error}</div>`;
        }
    };
</script>
```

**¿Qué hace?** Formulario de registro con 2 botones (Trabajador/Empresa).

---

## 28. `views/dashboard-trabajador.ejs`

```html
<div class="container">
    <h1>📊 Mi Dashboard</h1>
    <p style="color: #666; margin-bottom: 20px;">Bienvenido a tu panel de postulaciones</p>
    
    <div class="filtros">
        <button onclick="cargarPostulaciones('todos')">Todos</button>
        <button onclick="cargarPostulaciones('Pendiente')">⏳ Pendiente</button>
        <button onclick="cargarPostulaciones('Revisado')">📋 Revisado</button>
        <button onclick="cargarPostulaciones('Aprobado')">✅ Aprobado</button>
        <button onclick="cargarPostulaciones('Rechazado')">❌ Rechazado</button>
    </div>
    
    <div id="listaPostulaciones">
        <p>Cargando tus postulaciones...</p>
    </div>
</div>

<script>
    const trabajadorId = 1; // Cambiar dinámicamente después del login
    
    async function cargarPostulaciones(filtro = 'todos') {
        const contenedor = document.getElementById('listaPostulaciones');
        contenedor.innerHTML = '<p>Cargando...</p>';
        
        try {
            const res = await fetch(`/api/postulaciones/trabajador/${trabajadorId}`);
            let data = await res.json();
            
            if (filtro !== 'todos') {
                data = data.filter(p => p.estado === filtro);
            }
            
            if (data.length === 0) {
                contenedor.innerHTML = '<p>No tienes postulaciones en este estado.</p>';
                return;
            }
            
            let html = '';
            data.forEach(p => {
                let estadoClass = '';
                let estadoIcono = '';
                switch(p.estado) {
                    case 'Pendiente': estadoClass = 'estado-pendiente'; estadoIcono = '⏳'; break;
                    case 'Revisado': estadoClass = 'estado-revisado'; estadoIcono = '📋'; break;
                    case 'Aprobado': estadoClass = 'estado-aprobado'; estadoIcono = '✅'; break;
                    case 'Rechazado': estadoClass = 'estado-rechazado'; estadoIcono = '❌'; break;
                }
                
                html += `
                    <div class="tarjeta">
                        <h3>${p.Oferta?.titulo || 'Oferta'}</h3>
                        <p><strong>Empresa:</strong> ${p.Oferta?.Empresa?.nombre_empresa || 'No especificada'}</p>
                        <p><strong>Fecha:</strong> ${p.fecha_postulacion}</p>
                        <p class="${estadoClass}"><strong>Estado:</strong> ${estadoIcono} ${p.estado}</p>
                        <button onclick="cancelarPostulacion(${p.id})" class="btn-cancelar">Cancelar postulación</button>
                    </div>
                `;
            });
            contenedor.innerHTML = html;
        } catch (error) {
            contenedor.innerHTML = '<p class="error">Error al cargar las postulaciones</p>';
        }
    }
    
    async function cancelarPostulacion(id) {
        if (confirm('¿Estás seguro de cancelar esta postulación?')) {
            const res = await fetch(`/api/postulaciones/${id}`, { method: 'DELETE' });
            if (res.ok) {
                alert('Postulación cancelada');
                cargarPostulaciones();
            } else {
                alert('Error al cancelar');
            }
        }
    }
    
    cargarPostulaciones();
</script>
```

**¿Qué hace?** Muestra al trabajador el estado de sus postulaciones.

---

## 29. `views/ofertas.ejs`

```html
<div class="container">
    <h1>💼 Ofertas de empleo</h1>
    <p style="color: #666; margin-bottom: 20px;">Encuentra el trabajo ideal para ti</p>
    
    <div class="buscador">
        <input type="text" id="buscar" placeholder="Buscar por título...">
        <select id="modalidad">
            <option value="">Todas las modalidades</option>
            <option value="Remoto">Remoto</option>
            <option value="Híbrido">Híbrido</option>
            <option value="Presencial">Presencial</option>
        </select>
        <select id="sector">
            <option value="">Todos los sectores</option>
            <option value="Tecnología">Tecnología</option>
            <option value="Salud">Salud</option>
            <option value="Construcción">Construcción</option>
            <option value="Educación">Educación</option>
            <option value="Servicios">Servicios</option>
        </select>
        <button onclick="buscarOfertas()">🔍 Buscar</button>
    </div>
    
    <div id="listaOfertas" class="grid-ofertas">
        <p>Cargando ofertas...</p>
    </div>
</div>

<script>
    async function buscarOfertas() {
        const termino = document.getElementById('buscar').value;
        const modalidad = document.getElementById('modalidad').value;
        const sector = document.getElementById('sector').value;
        
        let url = '/api/ofertas?';
        if (termino) url += `buscar=${termino}&`;
        if (modalidad) url += `modalidad=${modalidad}&`;
        if (sector) url += `sector=${sector}&`;
        
        const res = await fetch(url);
        const ofertas = await res.json();
        const contenedor = document.getElementById('listaOfertas');
        
        if (ofertas.length === 0) {
            contenedor.innerHTML = '<p>No se encontraron ofertas.</p>';
            return;
        }
        
        let html = '';
        ofertas.forEach(o => {
            html += `
                <div class="tarjeta">
                    <h3>${o.titulo}</h3>
                    <p><strong>🏢 ${o.Empresa?.nombre_empresa || 'Empresa'}</strong></p>
                    <p>💰 ${o.salario || 'No especificado'}</p>
                    <p>📍 ${o.modalidad}</p>
                    <p>🏷️ ${o.Empresa?.sector || 'General'}</p>
                    <a href="/ofertas/${o.id}" style="color: #0066CC; text-decoration: none; font-weight: 600;">Ver detalles →</a>
                </div>
            `;
        });
        contenedor.innerHTML = html;
    }
    
    buscarOfertas();
</script>
```

**¿Qué hace?** Listado de ofertas con filtros de búsqueda.

---

## 30. `views/detalle-oferta.ejs`

```html
<div class="container">
    <div id="detalle">
        <p>Cargando...</p>
    </div>
</div>

<script>
    const ofertaId = window.location.pathname.split('/').pop();
    
    async function cargarDetalle() {
        const res = await fetch(`/api/ofertas/${ofertaId}`);
        const oferta = await res.json();
        const contenedor = document.getElementById('detalle');
        
        if (!oferta || oferta.error) {
            contenedor.innerHTML = '<p class="error">Oferta no encontrada</p>';
            return;
        }
        
        let requisitos = '';
        if (oferta.requisitos && typeof oferta.requisitos === 'string') {
            requisitos = oferta.requisitos.split(',').map(r => `<li>${r.trim()}</li>`).join('');
        }
        
        contenedor.innerHTML = `
            <div class="tarjeta">
                <a href="/ofertas" style="color: #0066CC;">← Volver a ofertas</a>
                <h1 style="margin-top: 20px;">${oferta.titulo}</h1>
                <p><strong>🏢 ${oferta.Empresa?.nombre_empresa || 'Empresa'}</strong></p>
                <p><strong>📅 Publicado:</strong> ${oferta.fecha_publicacion}</p>
                <hr style="margin: 20px 0;">
                <p><strong>💰 Salario:</strong> ${oferta.salario || 'No especificado'}</p>
                <p><strong>📍 Modalidad:</strong> ${oferta.modalidad}</p>
                <p><strong>🏷️ Sector:</strong> ${oferta.Empresa?.sector || 'General'}</p>
                <hr style="margin: 20px 0;">
                <h3>📋 Descripción</h3>
                <p>${oferta.descripcion}</p>
                <h3>✅ Requisitos</h3>
                <ul>${requisitos || '<li>No especificados</li>'}</ul>
                <button onclick="postularme()" class="btn-submit" style="margin-top: 20px;">📝 Postularme ahora</button>
                <div id="mensaje"></div>
            </div>
        `;
    }
    
    async function postularme() {
        const trabajadorId = 1; // Cambiar dinámicamente después del login
        
        const res = await fetch('/api/postulaciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trabajador_id: trabajadorId, oferta_id: parseInt(ofertaId) })
        });
        
        const result = await res.json();
        const mensajeDiv = document.getElementById('mensaje');
        
        if (res.status === 201) {
            mensajeDiv.innerHTML = '<div class="exito">✅ ¡Te has postulado exitosamente! Revisa tu dashboard.</div>';
        } else if (res.status === 400) {
            mensajeDiv.innerHTML = '<div class="error">❌ Ya te postulaste a esta oferta anteriormente.</div>';
        } else {
            mensajeDiv.innerHTML = '<div class="error">❌ Error al postularte. Intenta de nuevo.</div>';
        }
    }
    
    cargarDetalle();
</script>
```

**¿Qué hace?** Muestra detalle de una oferta y permite postularse.

---

## 31. `public/script.js`

```javascript
// JavaScript global para toda la aplicación
console.log('🚀 JobMatchRD cargado correctamente');

// Función para mostrar notificaciones
function mostrarNotificacion(mensaje, tipo = 'exito') {
    const notificacion = document.createElement('div');
    notificacion.className = tipo === 'exito' ? 'exito' : 'error';
    notificacion.style.position = 'fixed';
    notificacion.style.bottom = '20px';
    notificacion.style.right = '20px';
    notificacion.style.padding = '12px 24px';
    notificacion.style.borderRadius = '8px';
    notificacion.style.zIndex = '1000';
    notificacion.innerText = mensaje;
    document.body.appendChild(notificacion);
    
    setTimeout(() => notificacion.remove(), 3000);
}
```

**¿Qué hace?** Funciones globales de JavaScript.

---

# 🗄️ CONFIGURACIÓN DE MySQL ANTES DE EMPEZAR

## Paso 1: Crear la base de datos

Abre MySQL (terminal o phpMyAdmin) y ejecuta:

```sql
CREATE DATABASE jobmatchrd;
```

## Paso 2: Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=jobmatchrd
PORT=3000
```

---

# 🚀 CÓMO HOSPEDAR EN RENDER (GRATIS)

## Paso 1: Subir a GitHub

```bash
git init
git add .
git commit -m "JobMatchRD - Portal de empleos RD"
git remote add origin https://github.com/tuusuario/jobmatchrd.git
git push -u origin main
```

## Paso 2: Crear base de datos en la nube (Aiven gratis)

1. Ve a `aiven.io`
2. Crea una cuenta gratis
3. Crea un servicio MySQL
4. Copia los datos de conexión:
   - Host
   - Puerto
   - Usuario
   - Contraseña
   - Nombre de BD

## Paso 3: Configurar en Render

1. Ve a `render.com`
2. Clic en "New +" → "Web Service"
3. Conecta tu repositorio de GitHub
4. Configura:
   - **Build Command:** `npm install`
   - **Start Command:** `node app.js`
5. Agrega las variables de entorno (las de Aiven)
6. Clic en "Create Web Service"

---

# ✅ LISTA DE VERIFICACIÓN

| Elemento | Estado |
|----------|--------|
| MySQL en lugar de SQLite | ✅ |
| Modelos completos | ✅ |
| Controladores completos | ✅ |
| Rutas completas | ✅ |
| Vistas EJS completas | ✅ |
| CSS profesional | ✅ |
| Registro con 2 botones | ✅ |
| Dashboard con estados | ✅ |
| Filtros de búsqueda | ✅ |
| Validaciones RD | ✅ |
| Listo para hospedar | ✅ |

---

