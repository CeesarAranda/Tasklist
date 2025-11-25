// URL base para las llamadas a la API
const URL_API = '/api/';
// Variables globales para almacenar instancias de Calendar y Chart
let calendario;
let graficaTareas;

// Evento que se ejecuta cuando el DOM está completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    // Verificación de autenticación: si estamos en el dashboard
    if (window.location.pathname === '/tablero/') {
        // Obtenemos el token de acceso del almacenamiento local
        const token = localStorage.getItem('token_acceso');
        // Si no hay token, redirigimos al login
        if (!token) window.location.href = '/';

        // Si hay token, inicializamos el dashboard
        inicializarTablero();
        // Solicitamos permiso para notificaciones del navegador
        solicitarPermisoNotificaciones();
        // Cargamos el nombre del usuario
        cargarNombreUsuario();
    }

    // Manejador del formulario de login
    const formularioLogin = document.getElementById('formulario-login');
    if (formularioLogin) {
        formularioLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nombreUsuario = document.getElementById('nombre-usuario').value;
            const contrasena = document.getElementById('contrasena').value;

            try {
                const respuesta = await fetch(`${URL_API}token/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: nombreUsuario, password: contrasena })
                });

                if (respuesta.ok) {
                    const datos = await respuesta.json();
                    localStorage.setItem('token_acceso', datos.access);
                    localStorage.setItem('token_refresco', datos.refresh);
                    localStorage.setItem('nombre_usuario', nombreUsuario);
                    Swal.fire({
                        icon: 'success',
                        title: '¡Bienvenido!',
                        text: 'Inicio de sesión exitoso',
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        window.location.href = '/tablero/';
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: 'Credenciales inválidas. Por favor verifica tu usuario y contraseña.'
                    });
                }
            } catch (error) {
                console.error(error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error de conexión',
                    text: 'No se pudo conectar con el servidor. Intenta de nuevo.'
                });
            }
        });
    }

    // Manejador del formulario de registro
    const formularioRegistro = document.getElementById('formulario-registro');
    if (formularioRegistro) {
        formularioRegistro.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nombreUsuario = document.getElementById('nombre-usuario').value;
            const contrasena = document.getElementById('contrasena').value;

            try {
                const respuesta = await fetch(`${URL_API}registro/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: nombreUsuario, password: contrasena })
                });

                if (respuesta.ok) {
                    Swal.fire({
                        icon: 'success',
                        title: '¡Registro exitoso!',
                        text: 'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.',
                        confirmButtonText: 'Ir a Login'
                    }).then(() => {
                        window.location.href = '/';
                    });
                } else {
                    const error = await respuesta.json();
                    let mensajeError = 'No se pudo crear la cuenta.';
                    if (error.username) {
                        mensajeError = 'Este nombre de usuario ya existe.';
                    }
                    Swal.fire({
                        icon: 'error',
                        title: 'Error en el registro',
                        text: mensajeError
                    });
                }
            } catch (error) {
                console.error(error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error de conexión',
                    text: 'No se pudo conectar con el servidor. Intenta de nuevo.'
                });
            }
        });
    }

    // Manejador del formulario de nueva tarea
    const formularioNuevaTarea = document.getElementById('formulario-nueva-tarea');
    if (formularioNuevaTarea) {
        formularioNuevaTarea.addEventListener('submit', async (e) => {
            e.preventDefault();
            const titulo = document.getElementById('titulo-tarea').value;
            const descripcion = document.getElementById('descripcion-tarea').value;
            const fechaVencimiento = document.getElementById('fecha-vencimiento-tarea').value;

            await crearTarea({ title: titulo, description: descripcion, due_date: fechaVencimiento });
            cerrarModal();
            formularioNuevaTarea.reset();
        });
    }
});

// Función para cargar y mostrar el nombre del usuario
async function cargarNombreUsuario() {
    const nombreUsuario = localStorage.getItem('nombre_usuario');
    const elementoNombre = document.getElementById('nombre-usuario');
    if (elementoNombre && nombreUsuario) {
        elementoNombre.textContent = nombreUsuario;
    }
}

// Función para inicializar todos los componentes del dashboard
async function inicializarTablero() {
    await cargarTareas();
    inicializarCalendario();
    actualizarEstadisticas();
    setInterval(verificarTareasPorVencer, 60000);
}

// Función para cargar las tareas desde la API
async function cargarTareas() {
    const token = localStorage.getItem('token_acceso');
    const respuesta = await fetch(`${URL_API}tareas/`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (respuesta.ok) {
        const tareas = await respuesta.json();
        renderizarListaTareas(tareas);
        if (calendario) {
            calendario.removeAllEvents();
            calendario.addEventSource(tareas.map(t => ({
                id: String(t.id),
                title: t.title,
                start: t.due_date,
                color: t.is_completed ? '#4caf50' : '#6200ea',
                extendedProps: {
                    tareaId: t.id,
                    descripcion: t.description,
                    completada: t.is_completed
                }
            })));
        }
    }
}

// Función para renderizar la lista de tareas en el DOM
function renderizarListaTareas(tareas) {
    const lista = document.getElementById('lista-tareas');
    lista.innerHTML = '';

    tareas.forEach(tarea => {
        const li = document.createElement('li');
        li.className = `task-item ${tarea.is_completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div>
                <strong>${tarea.title}</strong>
                <div style="font-size: 0.8em; color: #666;">
                    ${tarea.due_date ? new Date(tarea.due_date).toLocaleString('es-MX') : 'Sin fecha de vencimiento'}
                </div>
            </div>
            <div style="display: flex; gap: 10px;">
                <span class="material-icons" style="cursor: pointer; color: ${tarea.is_completed ? 'green' : '#ccc'}" 
                      onclick="alternarTarea(${tarea.id}, ${!tarea.is_completed})">
                    check_circle
                </span>
                <span class="material-icons" style="cursor: pointer; color: #ff5252" 
                      onclick="eliminarTarea(${tarea.id})">
                    delete
                </span>
            </div>
        `;
        lista.appendChild(li);
    });
}

// Función para inicializar el calendario de FullCalendar
function inicializarCalendario() {
    const elementoCalendario = document.getElementById('calendario');
    calendario = new FullCalendar.Calendar(elementoCalendario, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        height: '100%',
        locale: 'es',
        buttonText: {
            today: 'Hoy',
            month: 'Mes',
            week: 'Semana',
            day: 'Día'
        },
        selectable: true,
        selectMirror: true,

        dateClick: function (info) {
            abrirModal();
            const fechaSeleccionada = new Date(info.date);
            fechaSeleccionada.setHours(9, 0, 0, 0);
            const year = fechaSeleccionada.getFullYear();
            const month = (fechaSeleccionada.getMonth() + 1).toString().padStart(2, '0');
            const day = fechaSeleccionada.getDate().toString().padStart(2, '0');
            const hours = fechaSeleccionada.getHours().toString().padStart(2, '0');
            const minutes = fechaSeleccionada.getMinutes().toString().padStart(2, '0');
            document.getElementById('fecha-vencimiento-tarea').value = `${year}-${month}-${day}T${hours}:${minutes}`;
        },

        eventClick: function (info) {
            info.jsEvent.preventDefault();
            const tareaId = info.event.extendedProps.tareaId;
            const tareaTitle = info.event.title;
            const tareaStart = info.event.start;

            Swal.fire({
                title: tareaTitle,
                html: `
                    <div style="text-align: left;">
                        <p><strong>📅 Fecha y hora:</strong><br>${tareaStart.toLocaleString('es-MX')}</p>
                        <p><strong>Estado:</strong> ${info.event.extendedProps.completada ? '✅ Completada' : '⏳ Pendiente'}</p>
                        ${info.event.extendedProps.descripcion ? `<p><strong>Descripción:</strong><br>${info.event.extendedProps.descripcion}</p>` : ''}
                    </div>
                `,
                icon: 'info',
                showCancelButton: true,
                showDenyButton: !info.event.extendedProps.completada,
                confirmButtonText: 'Cerrar',
                denyButtonText: info.event.extendedProps.completada ? '' : 'Marcar como completada',
                cancelButtonText: 'Eliminar tarea',
                cancelButtonColor: '#d33',
                confirmButtonColor: '#3085d6',
                denyButtonColor: '#28a745'
            }).then((result) => {
                if (result.isDenied) {
                    alternarTarea(tareaId, true);
                } else if (result.dismiss === Swal.DismissReason.cancel) {
                    eliminarTarea(tareaId);
                }
            });
        },

        datesSet: function (info) {
            console.log(`Vista cambiada: ${info.view.type}`);
            console.log(`Rango visible: ${info.startStr} a ${info.endStr}`);
        }
    });
    calendario.render();
}

// Función para actualizar las estadísticas y la gráfica
async function actualizarEstadisticas() {
    const token = localStorage.getItem('token_acceso');
    const respuesta = await fetch(`${URL_API}estadisticas/`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (respuesta.ok) {
        const datos = await respuesta.json();
        const ctx = document.getElementById('grafica-tareas').getContext('2d');
        if (graficaTareas) graficaTareas.destroy();

        graficaTareas = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Completadas', 'Pendientes'],
                datasets: [{
                    data: [datos.completadas, datos.pendientes],
                    backgroundColor: ['#4caf50', '#ff9800']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
}

// Función para crear una nueva tarea
async function crearTarea(datosTarea) {
    const token = localStorage.getItem('token_acceso');
    const respuesta = await fetch(`${URL_API}tareas/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(datosTarea)
    });

    if (respuesta.ok) {
        Swal.fire({
            icon: 'success',
            title: '¡Tarea creada!',
            text: 'La tarea se ha agregado correctamente.',
            timer: 1500,
            showConfirmButton: false
        });
    }
    inicializarTablero();
}

// Función para alternar el estado completado/pendiente de una tarea
async function alternarTarea(id, estaCompletada) {
    const token = localStorage.getItem('token_acceso');
    const respuesta = await fetch(`${URL_API}tareas/${id}/`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_completed: estaCompletada })
    });

    if (respuesta.ok && estaCompletada) {
        Swal.fire({
            icon: 'success',
            title: '¡Tarea completada!',
            timer: 1000,
            showConfirmButton: false
        });
    }
    inicializarTablero();
}

// Función para eliminar una tarea
async function eliminarTarea(id) {
    const token = localStorage.getItem('token_acceso');
    if (await Swal.fire({
        title: '¿Estás seguro?',
        text: 'Esta acción no se puede deshacer',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then(r => r.isConfirmed)) {
        await fetch(`${URL_API}tareas/${id}/`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        inicializarTablero();
    }
}

// Función para solicitar permiso de notificaciones del navegador
function solicitarPermisoNotificaciones() {
    if (Notification.permission !== 'granted') {
        Notification.requestPermission();
    }
}

// Objeto para rastrear qué notificaciones ya se han enviado
const notificacionesEnviadas = {};

// Función para verificar tareas que están por vencer
function verificarTareasPorVencer() {
    const token = localStorage.getItem('token_acceso');
    fetch(`${URL_API}tareas/`, { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json())
        .then(tareas => {
            const ahora = new Date();
            tareas.forEach(tarea => {
                if (!tarea.is_completed && tarea.due_date) {
                    const fechaVencimiento = new Date(tarea.due_date);
                    const diferencia = fechaVencimiento - ahora;

                    if (!notificacionesEnviadas[tarea.id]) {
                        notificacionesEnviadas[tarea.id] = {
                            recordatorio5min: false,
                            horaExacta: false
                        };
                    }

                    if (diferencia > 270000 && diferencia <= 330000 && !notificacionesEnviadas[tarea.id].recordatorio5min) {
                        new Notification(`⏰ Recordatorio: ${tarea.title}`, {
                            body: `Tu tarea vence en 5 minutos (${fechaVencimiento.toLocaleTimeString('es-MX')})`,
                            tag: `tarea-${tarea.id}-recordatorio`
                        });
                        notificacionesEnviadas[tarea.id].recordatorio5min = true;
                    }

                    if (diferencia > -30000 && diferencia <= 30000 && !notificacionesEnviadas[tarea.id].horaExacta) {
                        new Notification(`🔔 ¡Es hora! ${tarea.title}`, {
                            body: `Tu tarea debe realizarse ahora (${fechaVencimiento.toLocaleTimeString('es-MX')})`,
                            tag: `tarea-${tarea.id}-exacta`,
                            requireInteraction: true
                        });
                        notificacionesEnviadas[tarea.id].horaExacta = true;
                    }

                    if (diferencia < -3600000) {
                        delete notificacionesEnviadas[tarea.id];
                    }
                }
            });
        });
}

// Funciones globales para los modales
window.abrirModal = () => {
    document.getElementById('modal-tarea').style.display = 'flex';
};

window.cerrarModal = () => {
    document.getElementById('modal-tarea').style.display = 'none';
};

window.cerrarSesion = () => {
    localStorage.removeItem('token_acceso');
    localStorage.removeItem('token_refresco');
    localStorage.removeItem('nombre_usuario');
    window.location.href = '/';
};
