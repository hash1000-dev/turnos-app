import express from 'express';
import { initDb } from './db/index.js';
import servicesRouter from './routes/services.js';
import { notFound, errorHandler } from './middlewares/errors.js';
import session from 'express-session';
import authRouter from './routes/auth.js';
import bookingsRouter from './routes/bookings.js';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

app.use(session({
    secret: process.env.SESSION_SECRET ||   'un-secreto-super-seguro-para-desarrollo',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // true en producción (https)
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 // día 1
    }
}));

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/services', servicesRouter);
app.use('/api/bookings', bookingsRouter);

app.use(notFound);
app.use(errorHandler);

await initDb();
app.listen(PORT, () => console.log(`http://localhost:${PORT}`));