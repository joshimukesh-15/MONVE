import { buildSetCookie, readBody, sendJson } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

export function createAuthController({ authService, config }) {
  const cookieHeaderFor = (token) =>
    buildSetCookie(config.authCookieName, token, {
      maxAge: config.authTokenTtlSeconds,
      httpOnly: true,
      sameSite: 'Lax',
      secure: config.nodeEnv === 'production',
    });

  const clearCookieHeader = () =>
    buildSetCookie(config.authCookieName, '', {
      maxAge: 0,
      httpOnly: true,
      sameSite: 'Lax',
      secure: config.nodeEnv === 'production',
    });

  return {
    async register(req, res) {
      const { json } = await readBody(req);
      const { user, token } = authService.register(json);
      sendJson(res, 201, { user }, { 'Set-Cookie': cookieHeaderFor(token) });
    },

    async login(req, res) {
      const { json } = await readBody(req);
      const { user, token } = authService.login(json);
      sendJson(res, 200, { user }, { 'Set-Cookie': cookieHeaderFor(token) });
    },

    logout(_req, res) {
      sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookieHeader() });
    },

    me(req, res) {
      const user = requireAuth(req);
      sendJson(res, 200, { user });
    },

    async requestOtp(req, res) {
      const { json } = await readBody(req);
      const result = authService.requestOtp(json);
      sendJson(res, 200, result);
    },

    async verifyOtp(req, res) {
      const { json } = await readBody(req);
      const { user, token } = authService.verifyOtp(json);
      sendJson(res, 200, { user }, { 'Set-Cookie': cookieHeaderFor(token) });
    },

    async resetPassword(req, res) {
      const { json } = await readBody(req);
      const result = authService.resetPassword(json);
      sendJson(res, 200, result);
    },
  };
}
