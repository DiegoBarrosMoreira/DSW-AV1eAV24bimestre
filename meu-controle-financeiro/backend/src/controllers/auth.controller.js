import * as authService from '../services/auth.service.js';

export async function register(request, response) {
  const result = await authService.register(request.validated.body);
  response.status(201).json(result);
}

export async function login(request, response) {
  response.json(await authService.login(request.validated.body));
}

export async function profile(request, response) {
  response.json({ user: await authService.getProfile(request.user.id) });
}
