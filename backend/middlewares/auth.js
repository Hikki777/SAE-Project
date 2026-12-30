const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

function extractToken(req) {
  const auth = req.headers.authorization || '';
  const [type, token] = auth.split(' ');
  if (type === 'Bearer' && token) return token;
  return null;
}

function verifyJWT(req, res, next) {
  if (!JWT_SECRET) {
    return res.status(503).json({ error: 'Autenticacion no configurada' });
  }

  // Log para depuración de tokens ausentes
  if (!req.headers.authorization) {
    console.warn(`[AUTH] Token ausente en petición: ${req.method} ${req.url}`);
  }

  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'No autorizado: token ausente' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email, rol: payload.rol };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'No autorizado: token inválido o expirado' });
  }
}

function signJWT(user, expiresIn = '8h') {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET no esta configurado');
  }

  return jwt.sign(
    {
      email: user.email,
      rol: user.rol,
    },
    JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn,
    }
  );
}

function verifyAdmin(req, res, next) {
  if (!req.user || req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado: se requieren permisos de administrador' });
  }
  next();
}

module.exports = { verifyJWT, signJWT, verifyAdmin };
