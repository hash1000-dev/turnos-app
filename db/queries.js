import { pool } from './index.js';

export async function listServices() {
    const { rows } = await pool.query('SELECT id, name, duration_min, price, active FROM services');
    return rows;
}

export async function getService(id) {
    const { rows } = await pool.query('SELECT id, name, duration_min, price, active FROM services WHERE id = $1', [id]);
    return rows[0] || null;
}

export async function createService({ name, duration_min, price }) {
    const { rows } = await pool.query(`
        INSERT INTO services (name, duration_min, price) 
        VALUES ($1, $2, $3) 
        RETURNING id, name, duration_min, price, active`, 
        [name, duration_min, price]
    );
    return rows[0];
}

export async function updateService(id, { name, duration_min, price, active }) {
    const { rows } = await pool.query(`
        UPDATE services
        SET name = $1, duration_min = $2, price = $3, active = $4
        WHERE id = $5
        RETURNING id, name, duration_min, price, active`,
        [name, duration_min, price, active, id]
    );
    return rows[0] || null;
}

export async function deleteService(id) {
    const result = await pool.query('DELETE FROM services WHERE id = $1', [id]);
    return result.rowCount;
}


// Usuarios

export async function createUser({ email, password_hash, role = 'client' }) {
    const { rows } = await pool.query('INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role', [email, password_hash, role]);
    return rows[0];
}

export async function getUserByEmail(email) {
    const { rows } = await pool.query('SELECT id, email, password_hash, role, created_at FROM users WHERE email = $1', [email]);
    return rows[0] || null;
}


// Bookings

// Función para buscar si ya hay un turno a esa hora exacta
export async function getBookingByTime(starts_at) {
    const { rows } = await pool.query(`
        SELECT id, user_id, service_id, starts_at, created_at FROM bookings WHERE starts_at = $1`, [starts_at]
    );
    return rows[0] || null;
}

// Crear el turno
export async function createBooking({ user_id, service_id, starts_at }) {
    const { rows } = await pool.query(`
        INSERT INTO bookings (user_id, service_id, starts_at) 
        VALUES ($1, $2, $3)
        RETURNING id, user_id, service_id, starts_at, created_at`, [user_id, service_id, starts_at]
    );
    return rows[0];
}

// Listar turnos
export async function listBookings(user_id = null) {
    let query = `
        SELECT b.id, b.starts_at,
        s.name AS service_name, s.price,
        u.email AS client_email
        FROM bookings b
        JOIN services s ON b.service_id = s.id
        JOIN users u ON b.user_id = u.id
    `;
    const params = [];

    if (user_id) {
        query += ' WHERE b.user_id = $1';
        params.push(user_id);
    }

    query += ' ORDER BY b.starts_at ASC';

    const { rows } = await pool.query(query, params);
    return rows;
}