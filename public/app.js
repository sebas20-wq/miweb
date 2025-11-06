// Función para cargar y mostrar todas las tareas
async function cargarTareas() {
    const response = await fetch('/api/tareas'); 
    const tareas = await response.json(); 
    
    const lista = document.getElementById('lista-tareas');
    lista.innerHTML = ''; 

    if (tareas.length === 0) {
        lista.innerHTML = '<p style="text-align: center; color: #6c757d;">¡No tienes tareas pendientes! Añade una con fecha y categoría.</p>';
        return;
    }

    // --- Lógica de Agrupación por Fecha (Tipo Agenda) ---
    const tareasPorFecha = {};
    tareas.forEach(tarea => {
        const fecha = tarea.fecha || 'Sin Fecha'; 
        if (!tareasPorFecha[fecha]) {
            tareasPorFecha[fecha] = [];
        }
        tareasPorFecha[fecha].push(tarea);
    });

    // Ordenar las fechas (las tareas sin fecha irán primero por el orden del SQL)
    const fechasOrdenadas = Object.keys(tareasPorFecha).sort((a, b) => {
        if (a === 'Sin Fecha') return -1;
        if (b === 'Sin Fecha') return 1;
        return new Date(a) - new Date(b);
    });

    fechasOrdenadas.forEach(fecha => {
        // --- Crear Encabezado de Fecha (Header) ---
        const fechaHeader = document.createElement('h3');
        fechaHeader.classList.add('fecha-header');
        
        if (fecha === 'Sin Fecha') {
            fechaHeader.textContent = 'Tareas sin fecha';
        } else {
            // Formateo de fecha legible
            const d = new Date(fecha + 'T00:00:00');
            fechaHeader.textContent = d.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        }
        lista.appendChild(fechaHeader);

        // --- Listar Tareas para esa Fecha ---
        tareasPorFecha[fecha].forEach(tarea => {
            const tareaDiv = document.createElement('div');
            tareaDiv.classList.add('tarea-item');
            
            const detalles = tarea.categoria || 'Sin Categoría';
            let tiempoHTML = '';
            
            if (tarea.hora) {
                tiempoHTML = `<span class="hora-item">${tarea.hora}</span>`;
            }
            
            tareaDiv.innerHTML = `
                <div class="tarea-content">
                    <span><strong>${tarea.titulo}</strong> <span class="categoria">[${detalles}]</span></span>
                    ${tiempoHTML}
                </div>
                <button class="btn-eliminar" data-id="${tarea.id}">Eliminar</button>
            `;
            lista.appendChild(tareaDiv);
        });
    });

    document.querySelectorAll('.btn-eliminar').forEach(button => {
        button.addEventListener('click', manejarEliminar);
    });
}

// Función para manejar el envío del formulario
document.getElementById('form-tarea').addEventListener('submit', async (e) => {
    e.preventDefault(); 
    
    // Captura los valores del formulario
    const titulo = document.getElementById('input-tarea').value.trim();
    const categoria = document.getElementById('select-categoria').value;
    const fecha = document.getElementById('input-fecha').value;
    const hora = document.getElementById('input-hora').value;

    if (!titulo) return;

    const datos = {
        titulo,
        categoria,
        fecha,
        hora
    };

    // Petición POST al servidor
    await fetch('/api/tareas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos) 
    });

    // Limpia los campos
    document.getElementById('input-tarea').value = ''; 
    document.getElementById('input-fecha').value = '';
    document.getElementById('input-hora').value = '';
    document.getElementById('select-categoria').value = 'Otro';
    
    cargarTareas(); 
});

// Función para manejar la eliminación (Petición DELETE)
async function manejarEliminar(e) {
    const id = e.target.getAttribute('data-id'); 
    
    await fetch(`/api/tareas/${id}`, {
        method: 'DELETE'
    });

    cargarTareas(); 
}

// Inicia la carga de tareas al cargar la página
cargarTareas();