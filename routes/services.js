import { Router } from 'express';
import * as q from '../db/queries.js';
import { requireAdmin } from '../middlewares/auth.js';

const router = Router();

router.get('/', async (req, res) => {
    res.json(await q.listServices());
});

router.get('/:id', async (req, res) => {
    const service = await q.getService(Number(req.params.id));

    if (!service) return res.status(404).json({ error: 'No existe' });
    res.json(service);
});

// router.post('/', requireAdmin, async (req, res) => {
//     const { name, duration_min, price } = req.body;

//     if (!name || !duration_min || !price) {
//         return res.status(400).json({ error: 'Faltan campos' });
//     }
//     res.status(201).json(await q.createService({ name, duration_min, price }));
// });

router.post('/', requireAdmin, async (req, res) => {
    console.log("Entrando a la ruta POST de services");
    console.log("Datos recibidos:", req.body);
    
    try {
        const { name, duration_min, price } = req.body;

        if (!name || !duration_min || !price) {
            return res.status(400).json({ error: 'Faltan campos' });
        }

        res.status(201).json(await q.createService({ name, duration_min, price }));
    } catch (err) {
        console.error("Error en POST:", err);

        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', requireAdmin, async (req, res) => {
    const { name, duration_min, price, active = 1 } = req.body;
    
    const updated = await q.updateService(Number(req.params.id), {
        name, duration_min, price, active,
    });
    if (!updated) return res.status(404).json({ error: 'No existe' });
    res.json(updated);
});

router.delete('/:id', requireAdmin, async (req, res) => {
    await q.deleteService(Number(req.params.id));
    res.status(204).end();
});

export default router;