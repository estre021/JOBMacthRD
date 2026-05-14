const { Sequelize } = require('sequelize');
require('dotenv').config();

let sequelize;

if (process.env.POSTGRES_URL) {
    // Configuración para Vercel Postgres
    sequelize = new Sequelize(process.env.POSTGRES_URL, {
        dialect: 'postgres',
        logging: false,
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        }
    });
} else {
    // Configuración para MySQL (Local o Clever Cloud)
    sequelize = new Sequelize(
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
}

// Probar conexión
const testConnection = async () => {
    try {
        await sequelize.authenticate();
        const dbType = process.env.POSTGRES_URL ? 'PostgreSQL (Vercel)' : 'MySQL';
        console.log(` Conexión a ${dbType} establecida correctamente`);
    } catch (error) {
        console.error(' Error al conectar con la base de datos:', error.message);
    }
};

testConnection();

module.exports = sequelize;
