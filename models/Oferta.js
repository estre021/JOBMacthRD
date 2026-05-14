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
