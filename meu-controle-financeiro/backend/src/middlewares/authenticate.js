import jwt from 'jsonwebtoken';
import { AppError } from '../utils/errors.js';

export function authenticate(request, _response, next) {
  const [scheme, token] = (request.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new AppError('Autenticação necessária.', 401));

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.user = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return next(new AppError('Token inválido ou expirado. Faça login novamente.', 401));
  }
}
