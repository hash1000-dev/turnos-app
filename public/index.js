// ==============================================
// ESTADO Y ELEMENTOS DEL DOM
// ==============================================
// Guardo el usuario en una variable global para saber quién está logueado
let currentUser = null;

// Tomo los elementos HTML que voy a usar
const authSection = document.getElementById('auth-section');
const registerSection = document.getElementById('register-section');
const mainSection = document.getElementById('main-section');
const userInfo = document.getElementById('user-info');
const logoutBtn = document.getElementById('logout-btn');

// ==============================================
// FUNCIÓN MAESTRA PARA REPETICIONES (FETCH)
// ==============================================
// Esta función es para no repetir muchas veces el "fetch(url, {...})"
async function apiFetch(endpoint, options = {}) {
    const res = await  fetch(`/api${endpoint}`, {
        ...options,
        credentials: 'include', // <--- Esto es para que JS envíe cookies en las peticiones. En producción (con HTTPS) es obligatorio.
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    // Si el servidor responde con un error (400, 403, 500), lo atrapamos
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error en la petición');
    }

    // Si todo está bien, devuelvo el JSON
    return res.status === 204 ? null : res.json();
}

// ==============================================
// LÓGICA DE VISTAS (Mostrar/Ocultar secciones)
// ==============================================
function showLoginView() {
    authSection.classList.remove('hidden');
    registerSection.classList.add('hidden');
    mainSection.classList.add('hidden');
    userInfo.textContent = 'No logueado';
    logoutBtn.classList.add('hidden');
}

async function showMainView() {
    authSection.classList.add('hidden');
    registerSection.classList.add('hidden');
    mainSection.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');

    userInfo.textContent = `Hola, ${currentUser.email} (${currentUser.role})`;

    // Si es admin oculto el formulario de reserva y cambio el título
    if (currentUser.role === 'admin') {
        document.getElementById('booking-section').classList.add('hidden');

        document.getElementById('bookings-title').textContent = 'Todos los Turnos (Admin)';
    } else {
        document.getElementById('booking-section').classList.remove('hidden');
        
        document.getElementById('bookings-title').textContent = 'Mis Turnos';
    }
    // Cargo los datos en pantalla
    await loadServices();
    await loadBookings();
}

// ==============================================
// CARGAR DATOS DESDE EL BACKEND
// ==============================================
async function loadServices() {
    const services = await apiFetch('/services');
    const list = document.getElementById('services-list');
    const select = document.getElementById('booking-service');

    list.innerHTML = '';
    select.innerHTML = '<option value="">Seleccioná un servicio...</option>';

    services.forEach(service => {
        // Agregamos a la lista visual
        list.innerHTML += `
            <li>
                <strong>${service.name}</strong> <br>
                <small>${service.duration_min} min - $${service.price}</small>
            </li>
        `;
        // Agregamos a las opciones del formulario
        select.innerHTML += `<option value="${service.id}">${service.name} (${service.price})</option>`;
    });
}

async function loadBookings() {
    const bookings = await apiFetch('/bookings');
    const list = document.getElementById('bookings-list');
    list.innerHTML = '';

    if (bookings.length === 0) {
        list.innerHTML = '<li>No hay turnos para mostrar.</li>';
        return;
    }

    bookings.forEach(b => {
    // Convierto la fecha a un formato legible (Ej: 20/5/2026, 15:30)
    const date = new Date(b.starts_at).toLocaleString('es-AR');

    // Si el backend me manda el mail del cliente (porque estoy logueado como Admin), entonces lo muestro
    const clientInfo = b.client_email ? `<br><small>Cliente: ${b.cliente_email}</small>` : '';

    list.innerHTML += `
        <li>
            <strong>${b.service_name}</strong> <br>
            <small>${date}</small>
            ${clientInfo}
        </li>
    `;
    });
}

// ==============================================
// EVENTOS (Clicks y Submits)
// ==============================================

// Alternar entre Login y Registro
document.getElementById('show-register').addEventListener('click', (e) => {
    e.preventDefault();
    authSection.classList.add('hidden');
    registerSection.classList.remove('hidden');
});

document.getElementById('show-login').addEventListener('click', (e) => {
    e.preventDefault();
    registerSection.classList.add('hidden');
    authSection.classList.remove('hidden');
});

// Formulario de LOGIN
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const data = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        currentUser = data.user;
        // Guardo en localStorage para que no se pierda al recargar la página
        localStorage.setItem('user', JSON.stringify(currentUser));
        await showMainView();
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

// Formulario de REGISTRO
document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        await apiFetch('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        alert('Cuenta creada. Ahora iniciá sesión.');
        document.getElementById('show-login').click(); // Es para simular un click en caso de iniciar sesión
    } catch (err) {
        alert('Error: ' + err.message);
    }
});

// Formulario de RESERVA
document.getElementById('booking-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const service_id = parseInt(document.getElementById('booking-srvice').value);
    const dateInput = document.getElementById('booking-date').value;

    if (!service_id || !dateInput) {
        return alert('Primero completa todos los campos');
    }

    // Convierto la fecha del input al formato que pide Postgres (ISO)
    const starts_at = new Date(dateInput).toISOString();

    try { 
        await apiFetch('/bookings', {
            method: 'POST',
            body: JSON.stringify({ service_id, starts_at })
        });
        alert('Turno reservado');
        document.getElementById('booking-form').reset();
        await loadBookings(); // Actualizo la lista
    } catch (err) {
        alert('Error al reservar: ' +err.message);
    }
});

// Botón de carrar sesión
logoutBtn.addEventListener('click', async () => {
    try {
        await apiFetch('/auth/logout', { method: 'POST' });
        currentUser = null;
        localStorage.removeItem('user');
        showLoginView();
    } catch (err) {
        alert(err.message);
    }
});

// ==============================================
// ARRANQUE INICIAL
// ==============================================
// Al cargar la página reviso si el usuario ya estaba logueado
async function init() {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        await showMainView();
    } else {
        showLoginView();
    }
}

init();