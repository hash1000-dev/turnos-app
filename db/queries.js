import { pool } from './index.js';

// services
export async function listServices() {
    const { rows } = await pool.query('SELECT * FROM services ORDER BY id');
    return rows;
}

export async function getService(id) {
    const { rows } = await pool.query('SELECT * FROM services WHERE id = $1', [id]);
    return rows[0] || null;
}

export async function createService({ name, duration_min, price }) {
    const { rows } = await pool.query(`
        INSERT INTO services (name, duration_min, price) VALUES ($1, $2, $3) RETURNING *`, [name, duration_min, price]
    );
    return rows[0];
}

export async function updateService(id, { name, duration_min, price, active }) {
    const { rows } = await pool.query(
        `UPDATE services
        SET name = $1, duration_min = $2, price = $3, active= $4
        WHERE id = $5
        RETURNING *`,
        [name, duration_min, price, active, id]
    );
    return rows[0] || null;
}

export async function deleteService(id) {
    const result = await pool.query('DELETE FROM services WHERE id = $1', [id]);
    return result.rowCount;
}