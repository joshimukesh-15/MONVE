import { AppError } from '../utils/errors.js';
import { verifyJwt } from '../utils/crypto.js';
import { parseCookies } from '../utils/http.js';

export function attachAuthUser(req, { store, config }) {
  const cookies = parseCookies(req.headers.cookie || '');
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = bearerToken || cookies[config.authCookieName] || '';

  if (!token) {
    req.user = null;
    return null;
  }

  const payload = verifyJwt(token, config.jwtSecret);
  if (!payload?.sub) {
    req.user = null;
    return null;
  }

  const user = store.findUserById(payload.sub);
  if (!user) {
    req.user = null;
    return null;
  }

  req.user = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
  return req.user;
}

export function requireAuth(req) {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Sign in required to access this resource.');
  }
  return req.user;
}

export function requireRole(req, role) {
  const user = requireAuth(req);
  if (user.role !== role) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action.');
  }
  return user;
}
