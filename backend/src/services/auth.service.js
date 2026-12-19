import { AppError } from '../utils/errors.js';
import {
  generateId,
  generateOtp,
  hashOtp,
  hashPassword,
  signJwt,
  verifyOtpHash,
  verifyPassword,
} from '../utils/crypto.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?\d[\d\s-]{8,14}\d$/;
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

function normalizePhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function findByIdentifier(store, identifier) {
  const raw = String(identifier || '').trim();
  if (EMAIL_PATTERN.test(raw)) {
    return store.findUserByEmail(raw.toLowerCase());
  }
  if (PHONE_PATTERN.test(raw)) {
    return store.findUserByPhone(normalizePhone(raw));
  }
  return null;
}

function issueSessionToken(user, config) {
  return signJwt(
    { sub: user.id, role: user.role, email: user.email },
    config.jwtSecret,
    config.authTokenTtlSeconds
  );
}

export function createAuthService({ store, config }) {
  return {
    register(body) {
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = normalizePhone(body.phone || '');
      const password = String(body.password || '');

      if (fullName.length < 2) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Enter your full name.');
      }
      if (!EMAIL_PATTERN.test(email)) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Enter a valid email address.');
      }
      if (phone.length !== 10) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Enter a valid 10-digit mobile number.');
      }
      if (password.length < 8) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Password must be at least 8 characters.');
      }
      if (store.findUserByEmail(email)) {
        throw new AppError(409, 'EMAIL_EXISTS', 'An account already exists with this email.');
      }
      if (store.findUserByPhone(phone)) {
        throw new AppError(409, 'PHONE_EXISTS', 'An account already exists with this mobile number.');
      }

      // Always force role to "customer" (prevent privilege escalation via mass assignment)
      const user = store.insertUser({
        id: generateId('usr'),
        fullName,
        email,
        phone,
        role: 'customer',
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      });

      const token = issueSessionToken(user, config);
      return { user: sanitizeUser(user), token };
    },

    login(body) {
      const identifier = String(body.identifier || body.email || '').trim();
      const password = String(body.password || '');
      if (!identifier || !password) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Enter both your email or phone and password.');
      }

      const user = findByIdentifier(store, identifier);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email/phone or password.');
      }

      const token = issueSessionToken(user, config);
      return { user: sanitizeUser(user), token };
    },

    requestOtp(body) {
      const identifier = String(body.identifier || '').trim();
      const user = findByIdentifier(store, identifier);
      if (!user) {
        throw new AppError(404, 'ACCOUNT_NOT_FOUND', 'No account matches that email or mobile number.');
      }

      const code = generateOtp();
      const expiresAt = Date.now() + OTP_TTL_MS;
      store.setOtpChallenge(user.id, {
        codeHash: hashOtp(code, config.jwtSecret),
        expiresAt,
        attempts: 0,
      });

      const response = {
        ok: true,
        expiresInSeconds: OTP_TTL_MS / 1000,
      };
      // Expose OTP only outside production so tests and local demos can verify the flow
      if (config.nodeEnv !== 'production') {
        response.devOtp = code;
      }
      return response;
    },

    verifyOtp(body) {
      const identifier = String(body.identifier || '').trim();
      const code = String(body.code || '').trim();
      const user = findByIdentifier(store, identifier);
      if (!user) {
        throw new AppError(401, 'INVALID_OTP', 'Invalid verification code.');
      }

      const challenge = store.getOtpChallenge(user.id);
      if (!challenge || challenge.expiresAt < Date.now()) {
        store.deleteOtpChallenge(user.id);
        throw new AppError(401, 'OTP_EXPIRED', 'Verification code expired. Request a new code.');
      }
      if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
        store.deleteOtpChallenge(user.id);
        throw new AppError(429, 'OTP_LOCKED', 'Too many failed attempts. Request a new code.');
      }
      if (!verifyOtpHash(code, challenge.codeHash, config.jwtSecret)) {
        store.setOtpChallenge(user.id, {
          ...challenge,
          attempts: challenge.attempts + 1,
        });
        throw new AppError(401, 'INVALID_OTP', 'Incorrect verification code.');
      }

      store.deleteOtpChallenge(user.id);
      const token = issueSessionToken(user, config);
      return { user: sanitizeUser(user), token };
    },

    resetPassword(body) {
      const identifier = String(body.identifier || '').trim();
      const code = String(body.code || '').trim();
      const newPassword = String(body.newPassword || '');

      if (newPassword.length < 8) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Use at least 8 characters for the new password.');
      }

      const user = findByIdentifier(store, identifier);
      if (!user) {
        throw new AppError(404, 'ACCOUNT_NOT_FOUND', 'No account matches that email or mobile number.');
      }
      const challenge = store.getOtpChallenge(user.id);
      if (!challenge || challenge.expiresAt < Date.now()) {
        store.deleteOtpChallenge(user.id);
        throw new AppError(401, 'OTP_EXPIRED', 'Verification code expired. Request a new code.');
      }
      if (!verifyOtpHash(code, challenge.codeHash, config.jwtSecret)) {
        throw new AppError(401, 'INVALID_OTP', 'Incorrect verification code.');
      }

      store.deleteOtpChallenge(user.id);
      const updated = store.updateUserPassword(user.id, hashPassword(newPassword));
      return { ok: true, user: sanitizeUser(updated) };
    },
  };
}
