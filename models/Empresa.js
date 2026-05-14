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
        type: DataTypes.STRING(11),
        allowNull: false,
        unique: true,
        validate: { len: [9, 11] }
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
