export function requireAuth(req, res) {
    if (!req.session.user) {
        return res.status(401).json({ error: 'No autorizado. Iniciá sesión.'});
    }
}

export function requireAdmin(req, res, next) {
    console.log("Entrado al middleware requireAdmin");

    if (!req.session || !req.session.user) {
        console.log("No hya sesión o usuario");
        return res.status(403).json({ error: 'No autorizado. Iniciá sesión.' });
    }

    console.log("Usuario en sesión:", req.session.user);

    if (req.session.user.role !== 'admin') {
        console.log("El usuario no es Admin");
        return res.status(403).json({ error: 'Acceso denegado. Se requiere ser Admin.' });
    }

    console.log("Pasa como Admin, vamos al controlador.");
    next();
}