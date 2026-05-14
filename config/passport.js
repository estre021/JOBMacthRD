const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const Trabajador = require('../models/Trabajador');

passport.serializeUser((user, done) => {
    // Detect type based on model or properties
    const tipo = user.nombre_empresa ? 'empresa' : 'trabajador';
    done(null, { id: user.id, tipo: tipo });
});

passport.deserializeUser(async (obj, done) => {
    try {
        if (obj.tipo === 'trabajador') {
            const trabajador = await Trabajador.findByPk(obj.id);
            done(null, trabajador);
        } else if (obj.tipo === 'empresa') {
            const Empresa = require('../models/Empresa');
            const empresa = await Empresa.findByPk(obj.id);
            done(null, empresa);
        } else {
            done(null, false);
        }
    } catch (error) {
        done(error, null);
    }
});

// Helper for finding or creating an OAuth user
const findOrCreateUser = async (profile, provider) => {
    const email = profile.emails && profile.emails[0] ? profile.emails[0].value : `${profile.id}@${provider}.com`;
    const nombre = profile.displayName || profile.username || 'Usuario';
    
    // Check by Provider ID
    let whereClause = {};
    if (provider === 'google') whereClause.googleId = profile.id;
    else if (provider === 'github') whereClause.githubId = profile.id;
    else if (provider === 'linkedin') whereClause.linkedinId = profile.id;

    let user = await Trabajador.findOne({ where: whereClause });
    
    if (!user) {
        // Fallback check by email just in case
        user = await Trabajador.findOne({ where: { email } });
        
        if (user) {
            // Update existing user with provider ID
            if (provider === 'google') user.googleId = profile.id;
            else if (provider === 'github') user.githubId = profile.id;
            else if (provider === 'linkedin') user.linkedinId = profile.id;
            await user.save();
        } else {
            // Create new user
            const newData = {
                nombre,
                email,
                cedula: null,
                telefono: null,
                profesion: null,
            };
            if (provider === 'google') newData.googleId = profile.id;
            else if (provider === 'github') newData.githubId = profile.id;
            else if (provider === 'linkedin') newData.linkedinId = profile.id;
            
            user = await Trabajador.create(newData);
        }
    }
    return user;
};

// Google Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'dummy',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy',
    callbackURL: '/api/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const user = await findOrCreateUser(profile, 'google');
        return done(null, user);
    } catch (error) {
        return done(error, null);
    }
}));

// GitHub Strategy
passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID || 'dummy',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || 'dummy',
    callbackURL: '/api/auth/github/callback',
    scope: ['user:email']
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const user = await findOrCreateUser(profile, 'github');
        return done(null, user);
    } catch (error) {
        return done(error, null);
    }
}));

// LinkedIn Strategy
passport.use(new LinkedInStrategy({
    clientID: process.env.LINKEDIN_CLIENT_ID || 'dummy',
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET || 'dummy',
    callbackURL: '/api/auth/linkedin/callback',
    scope: ['r_emailaddress', 'r_liteprofile']
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const user = await findOrCreateUser(profile, 'linkedin');
        return done(null, user);
    } catch (error) {
        return done(error, null);
    }
}));

module.exports = passport;
