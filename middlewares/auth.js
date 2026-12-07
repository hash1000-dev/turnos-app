export function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ error: 'No autorizado. Iniciá sesión.'});
    }
    next();
}

export function requireAdmin(req, res, next) {

    if (!req.session || !req.session.user) {
        return res.status(403).json({ error: 'No autorizado. Iniciá sesión.' });
    }

    if (req.session.user.role !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere ser Admin.' });
    }
    next();
}