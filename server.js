import express from 'express';
import { initDb } from './db/index.js';
import servicesRouter from './routes/services.js';
import { notFound, errorHandler } from './middlewares/errors.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api/services', servicesRouter);

app.use(notFound);
app.use(errorHandler);

await initDb();
app.listen(PORT, () => console.log(`http://localhost:${PORT}`));