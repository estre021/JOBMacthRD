        e.preventDefault();
        const user = SessionAPI.getSession();
        const btn = document.getElementById('btnGuardarPerfil');
        const mensajeDiv = document.getElementById('mensaje-edicion');
        
        btn.innerHTML = 'Guardando...';
        btn.disabled = true;
        mensajeDiv.innerHTML = '';

        const habilidades = document.getElementById('input-habilidades').value;
        const certificadosRaw = document.getElementById('input-certificados').value;
        const certificados = certificadosRaw.split('\\n').map(c => c.trim()).filter(c => c);

        try {
            const res = await fetch(`/api/trabajadores/${user.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ habilidades, certificados })
            });

            if (res.ok) {
                mensajeDiv.innerHTML = '<div style="color: var(--success); font-weight: 600; display: flex; align-items: center; gap: 8px;"><i class="fa-solid fa-circle-check"></i> Perfil actualizado exitosamente.</div>';
                await cargarDatosPerfil(user.id);
                setTimeout(() => {
                    cerrarModalEdicion();
                    btn.innerHTML = 'Guardar Cambios';
                    btn.disabled = false;
                }, 1500);
            } else {
                mensajeDiv.innerHTML = '<div style="color: var(--danger); font-weight: 600;"><i class="fa-solid fa-triangle-exclamation"></i> Error al actualizar perfil.</div>';
                btn.innerHTML = 'Guardar Cambios';
                btn.disabled = false;
            }
        } catch (error) {
            mensajeDiv.innerHTML = '<div style="color: var(--danger); font-weight: 600;"><i class="fa-solid fa-triangle-exclamation"></i> Error de conexiÃ³n.</div>';
            btn.innerHTML = 'Guardar Cambios';
            btn.disabled = false;
        }
    }

    function aplicarFiltro(boton, filtro) {
        document.querySelectorAll('#filtros-container button').forEach(b => b.classList.remove('active-filter'));
        boton.classList.add('active-filter');
        cargarPostulaciones(filtro);
    }

    async function cargarPerfilIA(userId) {
        try {
            const res = await fetch(`/api/trabajadores/${userId}/ai-profile`);
            if (res.ok) {
                const data = await res.json();
                
                // Mostrar solo si hay evaluaciÃ³n IA
                if (data.cv_score) {
                    document.getElementById('aiProfileSection').style.display = 'block';
                    document.getElementById('ai-score').innerText = data.cv_score;
                    
                    const suggestionsContainer = document.getElementById('ai-suggestions');
                    if (data.cv_evaluation && data.cv_evaluation.suggestions) {
                        suggestionsContainer.innerHTML = data.cv_evaluation.suggestions.map(s => `
                            <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.05); padding: 16px 20px; border-radius: 12px; display: flex; gap: 15px; align-items: start; transition: transform 0.2s; cursor: default;" onmouseover="this.style.transform='translateX(5px)'; this.style.background='rgba(255,255,255,0.08)';" onmouseout="this.style.transform='translateX(0)'; this.style.background='rgba(255,255,255,0.05)';">
                                <div style="color: var(--secondary); margin-top: 2px;"><i class="fa-solid fa-angles-right"></i></div>
                                <div style="font-size: 15px; line-height: 1.6; color: #e2e8f0;">${s}</div>
                            </div>
                        `).join('');
                    } else {
                        suggestionsContainer.innerHTML = '<div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); padding: 20px; border-radius: 12px; color: #a7f3d0; text-align: center;"><i class="fa-solid fa-star" style="font-size: 24px; margin-bottom: 10px;"></i><br>Â¡Tu perfil es excelente! Sigue asÃ­.</div>';
                    }
                }

                // Mostrar ofertas recomendadas
                if (data.ofertasRecomendadas && data.ofertasRecomendadas.length > 0) {
                    document.getElementById('aiOffersSection').style.display = 'block';
                    const ofertasContainer = document.getElementById('listaOfertasIA');
                    ofertasContainer.innerHTML = data.ofertasRecomendadas.map(o => `
                        <div style="background: white; border-radius: 16px; padding: 20px; border: 1px solid #eaeaea; box-shadow: 0 4px 6px rgba(0,0,0,0.02);">
                            <h3 style="font-size: 18px; margin-bottom: 8px;">${o.titulo}</h3>
                            <p style="color: #666; font-size: 14px; margin-bottom: 15px;"> ${o.Empresa ? o.Empresa.nombre_empresa : 'Empresa Privada'}</p>
                            <a href="/ofertas/${o.id}" class="btn-submit" style="display: block; text-align: center; padding: 10px; font-size: 14px;">Ver Oferta</a>
                        </div>
                    `).join('');
                }
            }
        } catch (error) {
            console.error("Error cargando perfil IA:", error);
        }
    }

    async function cargarPostulaciones(filtro = 'todos') {
        const user = SessionAPI.getSession();
        const trabajadorId = user.id;
        const contenedor = document.getElementById('listaPostulaciones');
        contenedor.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Cargando tus postulaciones...</p>';
        
        try {
            const res = await fetch(`/api/postulaciones/trabajador/${trabajadorId}`);
            let postulaciones = await res.json();
            
            // Actualizar estadÃ­sticas usando case-insensitive check
            document.getElementById('stat-total').innerText = postulaciones.length;
            document.getElementById('stat-aprobadas').innerText = postulaciones.filter(p => p.estado && p.estado.toLowerCase() === 'aprobado').length;
            document.getElementById('stat-pendientes').innerText = postulaciones.filter(p => p.estado && (p.estado.toLowerCase() === 'pendiente' || p.estado.toLowerCase() === 'revisado')).length;
            
            if (filtro !== 'todos') {
                postulaciones = postulaciones.filter(p => p.estado && p.estado.toLowerCase() === filtro.toLowerCase());
            }
            
            if (postulaciones.length === 0) {
                contenedor.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--gray); padding: 40px; background: var(--light); border-radius: 16px;">AÃºn no tienes postulaciones en esta categorÃ­a.</p>';
                return;
            }
            
            let html = '';
            postulaciones.forEach(p => {
                const oferta = p.Ofertum || p.Oferta; // Soporte para ambos nombres por si acaso
                const fecha = new Date(p.fecha_postulacion + 'T00:00:00').toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' });
                html += `
                    <div class="tarjeta" style="padding: 0; display: flex; flex-direction: column; height: 100%;">
                        <div style="padding: 24px; flex-grow: 1;">
                            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 20px; gap: 10px;">
                                <div style="display: flex; gap: 15px; align-items: center;">
                                    <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(79, 70, 229, 0.1); display: flex; align-items: center; justify-content: center; color: var(--primary); font-size: 20px; flex-shrink: 0;">
                                        <i class="fa-solid fa-briefcase"></i>
                                    </div>
                                    <div>
                                        <h3 style="font-size: 18px; color: var(--dark); margin: 0; line-height: 1.2;">${oferta?.titulo || 'Oferta Eliminada'}</h3>
                                        <p style="color: var(--gray); margin: 5px 0 0; font-size: 14px;"><i class="fa-regular fa-building" style="margin-right: 5px;"></i>${oferta?.Empresa?.nombre_empresa || 'Empresa Privada'}</p>
                                    </div>
                                </div>
                                <span class="estado-${p.estado.toLowerCase()}" style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; flex-shrink: 0;">${p.estado}</span>
                            </div>
                            
                            <div style="border-top: 1px solid rgba(0,0,0,0.05); padding-top: 15px; margin-top: 10px;">
                                <div style="font-size: 13px; color: var(--gray); display: flex; align-items: center; gap: 6px;">
                                    <i class="fa-regular fa-calendar-check" style="color: var(--secondary);"></i> Postulado el: <strong>${fecha}</strong>
                                </div>
                            </div>
                        </div>
                        <a href="/ofertas/${oferta?.id}" style="display: block; background: rgba(79, 70, 229, 0.05); text-align: center; padding: 15px; color: var(--primary); font-weight: 700; text-decoration: none; transition: all 0.3s;" onmouseover="this.style.background='var(--primary)'; this.style.color='white';" onmouseout="this.style.background='rgba(79, 70, 229, 0.05)'; this.style.color='var(--primary)';">
                            Ver Detalles <i class="fa-solid fa-arrow-right" style="margin-left: 5px;"></i>
                        </a>
                    </div>
                `;
            });
            contenedor.innerHTML = html;
        } catch (error) {
            contenedor.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--danger);">Error cargando postulaciones.</p>';
        }
    }
</script>
