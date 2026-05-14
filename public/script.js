// JavaScript global para toda la aplicación
console.log(' JobMatchRD cargado correctamente');

// Sistema de Sesión (Frontend)
const SessionAPI = {
    setSession: (user) => localStorage.setItem('jobmatchrd_user', JSON.stringify(user)),
    getSession: () => JSON.parse(localStorage.getItem('jobmatchrd_user')),
    clearSession: () => localStorage.removeItem('jobmatchrd_user')
};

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
    notificacion.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
    notificacion.style.animation = 'slideUp 0.3s ease-out forwards';
    notificacion.innerText = mensaje;
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.style.animation = 'slideDown 0.3s ease-in forwards';
        setTimeout(() => notificacion.remove(), 300);
    }, 3000);
}

// Actualizar Navbar en base a la sesión
document.addEventListener('DOMContentLoaded', () => {
    const user = SessionAPI.getSession();
    const navLinks = document.getElementById('auth-nav-links');
    const dashboardLink = document.getElementById('dashboard-link');
    
    if (user) {
        if (dashboardLink) {
            dashboardLink.style.display = 'inline-block';
            if (user.tipo === 'trabajador' && user.perfil_completado === false) {
                dashboardLink.href = '/completar-perfil';
            } else {
                dashboardLink.href = user.tipo === 'empresa' ? '/dashboard-empresa' : '/dashboard';
            }
        }
        
        if (navLinks) {
            navLinks.innerHTML = `
                <span style="font-weight: 600; color: var(--primary); margin-right: 10px;"> Hola, ${user.nombre}</span>
                <a href="#" onclick="cerrarSesion()" class="btn-login" style="border-color: var(--danger); color: var(--danger);">Cerrar sesión</a>
            `;
        }
    } else {
        if (dashboardLink) {
            dashboardLink.style.display = 'none';
        }
    }
});

function cerrarSesion() {
    SessionAPI.clearSession();
    window.location.href = '/';
}
