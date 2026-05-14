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
