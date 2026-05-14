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
        allowNull: true,
        unique: true
    },
    telefono: {
        type: DataTypes.STRING,
        allowNull: true
    },
    profesion: {
        type: DataTypes.STRING,
        allowNull: true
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
    },
    foto_perfil: {
        type: DataTypes.STRING,
        allowNull: true
    },
    idiomas: {
        type: DataTypes.STRING,
        allowNull: true
    },
    nivel_educativo: {
        type: DataTypes.STRING,
        allowNull: true
    },
    portafolio_url: {
        type: DataTypes.STRING,
        allowNull: true
    },
    certificados: {
        type: DataTypes.JSON,
        allowNull: true
    },
    googleId: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    githubId: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    linkedinId: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    cv_score: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    cv_evaluation: {
        type: DataTypes.JSON,
        allowNull: true
    },
    quiz_completado: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    perfil_completado: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    curriculum_pdf: {
        type: DataTypes.STRING,
        allowNull: true
    },
    cv_report_url: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'trabajadores',
    timestamps: true
});

module.exports = Trabajador;
