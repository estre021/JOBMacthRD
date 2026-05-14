const sequelize = require('./config/database');
const Empresa = require('./models/Empresa');
const Oferta = require('./models/Oferta');

async function seedDatabase() {
    try {
        await sequelize.authenticate();
        console.log('Conectado a la base de datos para insertar datos...');

        // Sincronizar modelos (por si acaso)
        await sequelize.sync({ alter: true });

        // Crear una empresa de prueba
        const empresa1 = await Empresa.create({
            nombre_empresa: 'Tech Solutions RD',
            rnc: '123456789',
            email_empresa: 'contacto@techsolutions.do',
            telefono: '809-555-0101',
            direccion: 'Av. Winston Churchill, Santo Domingo',
            sector: 'Tecnología',
            descripcion: 'Empresa líder en desarrollo de software en la República Dominicana.'
        });

        const empresa2 = await Empresa.create({
            nombre_empresa: 'Constructora Nacional',
            rnc: '987654321',
            email_empresa: 'info@constructoranacional.do',
            telefono: '809-555-0202',
            direccion: 'Santiago de los Caballeros',
            sector: 'Construcción',
            descripcion: 'Desarrollo de proyectos inmobiliarios.'
        });

        // Crear ofertas
        await Oferta.bulkCreate([
            {
                empresa_id: empresa1.id,
                titulo: 'Desarrollador Web Full Stack',
                descripcion: 'Buscamos un desarrollador Node.js y React para unirse a nuestro equipo.',
                requisitos: 'Experiencia con Node.js, React, MySQL, 2 años de experiencia.',
                salario: 'RD$ 60,000 - 80,000',
                modalidad: 'Remoto'
            },
            {
                empresa_id: empresa1.id,
                titulo: 'Diseñador UI/UX',
                descripcion: 'Diseñador creativo para crear interfaces web modernas e intuitivas.',
                requisitos: 'Figma, Adobe XD, Portafolio requerido.',
                salario: 'RD$ 45,000 - 55,000',
                modalidad: 'Híbrido'
            },
            {
                empresa_id: empresa2.id,
                titulo: 'Ingeniero Civil Residente',
                descripcion: 'Supervisión de obras en la zona norte del país.',
                requisitos: 'Ingeniero Civil colegiado, 5 años de experiencia, vehículo propio.',
                salario: 'RD$ 90,000',
                modalidad: 'Presencial'
            },
            {
                empresa_id: empresa2.id,
                titulo: 'Asistente Administrativo',
                descripcion: 'Buscamos asistente para el área de recursos humanos y compras.',
                requisitos: 'Estudiante universitario, manejo de Excel, proactividad.',
                salario: 'RD$ 25,000',
                modalidad: 'Presencial'
            }
        ]);

        console.log(' ¡Datos de prueba insertados exitosamente!');
        process.exit(0);
    } catch (error) {
        console.error(' Error insertando datos:', error.message);
        process.exit(1);
    }
}

seedDatabase();
