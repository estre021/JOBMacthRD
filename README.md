# JobMatchRD 🇩🇴

**JobMatchRD** es una plataforma moderna y profesional de búsqueda de empleo diseñada específicamente para el mercado de la República Dominicana. El sistema conecta de manera eficiente a talentos locales con empresas, ofreciendo una experiencia de usuario premium, intuitiva y rápida.

## 🚀 Características Principales

- **Diseño Premium**: Interfaz moderna, limpia y responsive, orientada a la mejor experiencia de usuario (UX).
- **Autenticación Multicanal**: Registro e inicio de sesión mediante Google, GitHub y LinkedIn.
- **Gestión de Perfiles**: Los trabajadores pueden crear perfiles detallados, subir CVs y gestionar sus certificaciones.
- **Publicación de Ofertas**: Las empresas pueden publicar y gestionar vacantes de empleo con facilidad.
- **Sistema de Postulación**: Seguimiento en tiempo real de las aplicaciones enviadas por los candidatos.
- **Validación RNC**: Integración (mock) para la validación de empresas mediante el Registro Nacional de Contribuyentes (RNC).

## 🛠️ Tecnologías Utilizadas

- **Backend**: [Node.js](https://nodejs.org/) con [Express](https://expressjs.com/).
- **Frontend**: [EJS](https://ejs.co/) (Embedded JavaScript templates) con layouts dinámicos.
- **Base de Datos**: [PostgreSQL](https://www.postgresql.org/) (Hospedada en **Vercel Postgres**) gestionada a través de [Sequelize ORM](https://sequelize.org/).
- **Hosting**: La aplicación está diseñada para ser desplegada en [Render](https://render.com/).

---

## 📥 Clonar el Repositorio

Para obtener una copia local del proyecto, ejecuta los siguientes comandos en tu terminal:

```bash
git clone https://github.com/tu-usuario/JOBMacthrd.git
cd JOBMacthrd
```

---

## ⚙️ Configuración Local

### 1. Instalación de Dependencias

Asegúrate de tener instalado [Node.js](https://nodejs.org/). Luego, instala los paquetes necesarios:

```bash
npm install
```

### 2. Variables de Entorno

Copia el archivo de ejemplo y configura tus credenciales:

```bash
cp .env.example .env
```

Edita el archivo `.env` con la configuración de tu base de datos. El proyecto está configurado para detectar automáticamente si usas **Vercel Postgres** mediante la variable `POSTGRES_URL`.

### 3. Preparación de la Base de Datos

Si usas **Vercel Postgres**, asegúrate de copiar la URL de conexión completa en la variable `POSTGRES_URL`. El proyecto utiliza `sequelize.sync({ alter: true })`, por lo que las tablas se crearán automáticamente en la base de datos de Vercel (o local) al iniciar la aplicación.

### 4. Carga de Datos de Prueba (Opcional)

Si deseas contar con empresas y ofertas de ejemplo iniciales, ejecuta el script de seeding:

```bash
node seed.js
```

---

## 🚀 Ejecución del Proyecto

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en: [http://localhost:3000](http://localhost:3000)

---

## 🌐 Despliegue (Render + Vercel)

Este proyecto está optimizado para desplegarse en **Render** utilizando **Vercel Postgres** como base de datos externa.

### Pasos para Render:
1. Crea un nuevo **Web Service** en Render y conecta tu repositorio de GitHub.
2. En la sección **Environment**, agrega todas las variables definidas en tu archivo `.env`.
   - **IMPORTANTE**: Asegúrate de incluir la variable `POSTGRES_URL` proporcionada por Vercel.
3. Configura el **Build Command**: `npm install`
4. Configura el **Start Command**: `npm start`
5. (Opcional) Para ejecutar los seeds en producción, puedes correr `node seed.js` a través del Shell de Render una única vez.

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

---

Desarrollado con ❤️ para impulsar el talento en la República Dominicana.
