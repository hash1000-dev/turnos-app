import { Router } from 'express';
import bcrypt from 'bcrypt';
import * as q from '../db/queries.js';

const router = Router();

// REGISTRO
router.post('/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email, !password) return res.status(400).json({ error: 'Email y contraseña obligatorios' });

    const userExists = await q.getUserByEmail(email);
    if (userExists) return res.status(400).json({ error: 'El email ya está registrado' });

    // Encriptar contraseña (el 10 es el costo del hash, más alto = más seguro, pero más lento)
    const password_hash = await bcrypt.hash(password, 10);

    // Por defecto creamos clientes. (Para cambiar a Admin lo voy a hacer a mano en la DB).
    const user = await q.createUser({ email, password_hash, role: 'client' });

    res.status(201).json({ message: 'Usuario creado', user });
});
    // LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await q.getUserByEmail(email);

    if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(401).json({ error: 'Credenciales inválidas' });

    // Guardo los datos en la sesión
    req.session.user = {id: user.id, email: user.email, role: user.role };

    res.json({ message: 'Login existoso', user: req.session.user });
});
        // LOGOUT
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Sesión cerrada' });
});

export default router;