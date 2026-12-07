import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import * as q from '../db/queries.js';

const router = Router();

router.use(requireAuth);

// Crear un turno (solo para usuarios logueados)
router.post('/', async (req, res) => {
    const { service_id, starts_at } = req.body;
    const user_id = req.session.user.id;

    if (!service_id || !starts_at) return res.status(400).json({ error: 'Se requieren ambos campos' });

    const service = await q.getService(service_id);
    if (!service) return res.status(400).json({ error: 'El servicio no existe' });

    // Verifico que no haya doble reserva a la misma hora
    const existingBooking = await q.getBookingByTime(starts_at);
    if (existingBooking) return res.status(409).json({ error: 'Ya hay un turno reservado a esa hora' });

    const booking = await q.createBooking({ user_id, service_id, starts_at });
    res.status(201).json({ message: 'Turno reservado con éxito', booking });
})

// Listar turnos
router.get('/', async (req, res) => {
    const { user } = req.session;

    if (user.role === 'admin') {
        // El admin puede ver todos los turnos
        const bookings = await q.listBookings();
        return res.json(bookings);
    } else {
        // El cliente solo puede ver sus propios turnos
        const bookings = await q.listBookings(user.id);
        return res.json(bookings);
    }
});

export default router;