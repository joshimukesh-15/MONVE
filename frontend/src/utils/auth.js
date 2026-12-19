const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?\d[\d\s-]{8,14}\d$/;

/**
 * Frontend-only demo checksum helper.
 * TODO: Replace with server-side bcrypt/argon2 password hashing and HTTP-only
 * JWT cookies when connecting to the backend API (backend/src/routes).
 */
export function demoHashPassword(rawPassword) {
  const input = `monve_demo_v1:${String(rawPassword)}`;
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  }
  return `demo_${hash.toString(16)}`;
}

export const SEED_USERS = [
  {
    id: 'usr-customer-1',
    fullName: 'Aarav Mehta',
    email: 'aarav@monve.studio',
    phone: '9820144102',
    role: 'customer',
    passwordHash: demoHashPassword('Monve@123'),
    createdAt: '2026-10-01T08:00:00.000Z',
  },
  {
    id: 'usr-admin-1',
    fullName: 'Meera Kapoor',
    email: 'admin@monve.studio',
    phone: '9811122004',
    role: 'admin',
    passwordHash: demoHashPassword('Admin@123'),
    createdAt: '2026-09-15T08:00:00.000Z',
  },
];

export function normalizePhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || '').trim().toLowerCase());
}

export function isValidPhone(value) {
  const trimmed = String(value || '').trim();
  return PHONE_PATTERN.test(trimmed) && normalizePhone(trimmed).length === 10;
}

export function validateEmailOrPhone(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return { valid: false, type: null, error: 'Enter your email or 10-digit mobile number.' };
  if (isValidEmail(trimmed)) return { valid: true, type: 'email', normalized: trimmed.toLowerCase(), error: '' };
  if (isValidPhone(trimmed)) return { valid: true, type: 'phone', normalized: normalizePhone(trimmed), error: '' };
  return { valid: false, type: null, error: 'Enter a valid email address or 10-digit mobile number.' };
}

export function maskIdentifier(identifier) {
  const check = validateEmailOrPhone(identifier);
  if (!check.valid) return String(identifier || '');
  if (check.type === 'email') {
    const [local, domain] = check.normalized.split('@');
    if (local.length <= 2) return `${local[0] || ''}*@${domain}`;
    return `${local[0]}${'*'.repeat(Math.min(4, local.length - 2))}${local[local.length - 1]}@${domain}`;
  }
  const digits = check.normalized;
  return `******${digits.slice(-4)}`;
}

export function evaluatePasswordStrength(password) {
  const raw = String(password || '');
  const checks = {
    length: raw.length >= 8,
    upper: /[A-Z]/.test(raw),
    lower: /[a-z]/.test(raw),
    number: /\d/.test(raw),
    symbol: /[^A-Za-z0-9]/.test(raw),
  };

  let score = 0;
  if (checks.length) score += 1;
  if (checks.upper && checks.lower) score += 1;
  if (checks.number) score += 1;
  if (checks.symbol) score += 1;

  const labels = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong'];
  return { score, label: labels[score], checks };
}

export function findUserByIdentifier(users, identifier) {
  const check = validateEmailOrPhone(identifier);
  if (!check.valid) return null;
  if (check.type === 'email') {
    return users.find((u) => u.email.toLowerCase() === check.normalized) || null;
  }
  return users.find((u) => normalizePhone(u.phone) === check.normalized) || null;
}

export function validateSignInForm({ identifier, password }) {
  const errors = {};
  const idCheck = validateEmailOrPhone(identifier);
  if (!idCheck.valid) errors.identifier = idCheck.error;
  if (!String(password || '').trim()) {
    errors.password = 'Enter your password.';
  }
  return errors;
}

export function authenticateWithPassword(users, identifier, password) {
  const user = findUserByIdentifier(users, identifier);
  if (!user) {
    return { ok: false, error: 'No account matches that email or mobile number.' };
  }
  if (user.passwordHash !== demoHashPassword(password)) {
    return { ok: false, error: 'Incorrect password. Try again or use OTP sign-in.' };
  }
  return { ok: true, user };
}

export function validateSignUpForm(form, existingUsers = []) {
  const errors = {};
  if (String(form.fullName || '').trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }
  if (!isValidEmail(form.email)) {
    errors.email = 'Enter a valid email address.';
  } else if (existingUsers.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase())) {
    errors.email = 'An account already exists with this email.';
  }
  if (!isValidPhone(form.phone)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  } else if (existingUsers.some((u) => normalizePhone(u.phone) === normalizePhone(form.phone))) {
    errors.phone = 'An account already exists with this mobile number.';
  }

  const strength = evaluatePasswordStrength(form.password);
  if (!strength.checks.length) {
    errors.password = 'Use at least 8 characters.';
  } else if (strength.score < 2) {
    errors.password = 'Include upper/lower letters, a number, or a symbol.';
  }

  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function registerUser(users, form) {
  const errors = validateSignUpForm(form, users);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, users, user: null };
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    fullName: form.fullName.trim(),
    email: form.email.trim().toLowerCase(),
    phone: normalizePhone(form.phone),
    role: 'customer',
    passwordHash: demoHashPassword(form.password),
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    errors: {},
    users: [newUser, ...users],
    user: newUser,
  };
}

export function resetUserPassword(users, identifier, newPassword) {
  const target = findUserByIdentifier(users, identifier);
  if (!target) {
    return { ok: false, error: 'No account matches that email or mobile number.', users };
  }
  const strength = evaluatePasswordStrength(newPassword);
  if (!strength.checks.length) {
    return { ok: false, error: 'Use at least 8 characters for the new password.', users };
  }
  const updatedUsers = users.map((u) =>
    u.id === target.id ? { ...u, passwordHash: demoHashPassword(newPassword) } : u
  );
  return {
    ok: true,
    error: '',
    users: updatedUsers,
    user: updatedUsers.find((u) => u.id === target.id),
  };
}

export function generateDemoOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function toPublicSession(user, rememberMe = true) {
  if (!user) return null;
  return {
    userId: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    rememberMe: Boolean(rememberMe),
    signedInAt: new Date().toISOString(),
  };
}
