import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateWithPassword,
  evaluatePasswordStrength,
  findUserByIdentifier,
  generateDemoOtp,
  maskIdentifier,
  registerUser,
  resetUserPassword,
  SEED_USERS,
  toPublicSession,
  validateEmailOrPhone,
  validateSignInForm,
  validateSignUpForm,
} from './auth.js';

test('validateEmailOrPhone accepts emails and 10-digit mobile numbers and rejects invalid values', () => {
  assert.equal(validateEmailOrPhone('aarav@monve.studio').type, 'email');
  assert.equal(validateEmailOrPhone('+91 98201 44102').type, 'phone');
  assert.equal(validateEmailOrPhone('abc').valid, false);
  assert.equal(validateEmailOrPhone('').valid, false);
});

test('maskIdentifier hides middle characters for emails and phone numbers', () => {
  assert.equal(maskIdentifier('aarav@monve.studio'), 'a***v@monve.studio');
  assert.equal(maskIdentifier('9820144102'), '******4102');
});

test('evaluatePasswordStrength scores weak and strong passwords correctly', () => {
  assert.equal(evaluatePasswordStrength('abc').score, 0);
  assert.ok(evaluatePasswordStrength('Monve@2026').score >= 4);
});

test('authenticateWithPassword matches email or phone and rejects wrong password', () => {
  const byEmail = authenticateWithPassword(SEED_USERS, 'aarav@monve.studio', 'Monve@123');
  assert.equal(byEmail.ok, true);
  assert.equal(byEmail.user.role, 'customer');

  const byPhone = authenticateWithPassword(SEED_USERS, '9811122004', 'Admin@123');
  assert.equal(byPhone.ok, true);
  assert.equal(byPhone.user.role, 'admin');

  const badPass = authenticateWithPassword(SEED_USERS, 'aarav@monve.studio', 'wrong');
  assert.equal(badPass.ok, false);

  const missing = authenticateWithPassword(SEED_USERS, 'nobody@monve.studio', 'Monve@123');
  assert.equal(missing.ok, false);
});

test('registerUser validates duplicates and creates a customer account safely', () => {
  const dupErrors = validateSignUpForm(
    {
      fullName: 'A',
      email: 'aarav@monve.studio',
      phone: '9820144102',
      password: 'short',
      confirmPassword: 'nope',
    },
    SEED_USERS
  );
  assert.ok(dupErrors.fullName);
  assert.ok(dupErrors.email);
  assert.ok(dupErrors.phone);
  assert.ok(dupErrors.password);
  assert.ok(dupErrors.confirmPassword);

  const created = registerUser(SEED_USERS, {
    fullName: 'Riya Sharma',
    email: 'riya@example.com',
    phone: '9876543210',
    password: 'Strong@Password1',
    confirmPassword: 'Strong@Password1',
  });
  assert.equal(created.ok, true);
  assert.equal(created.user.role, 'customer');
  assert.equal(created.users.length, SEED_USERS.length + 1);
  assert.equal(findUserByIdentifier(created.users, '9876543210')?.email, 'riya@example.com');
});

test('resetUserPassword updates password hash cleanly and OTP is 6 digits', () => {
  const reset = resetUserPassword(SEED_USERS, 'aarav@monve.studio', 'NewPass@99');
  assert.equal(reset.ok, true);
  assert.equal(
    authenticateWithPassword(reset.users, 'aarav@monve.studio', 'NewPass@99').ok,
    true
  );
  assert.equal(
    authenticateWithPassword(reset.users, 'aarav@monve.studio', 'Monve@123').ok,
    false
  );
  assert.match(generateDemoOtp(), /^\d{6}$/);
  assert.equal(validateSignInForm({ identifier: '', password: '' }).identifier !== undefined, true);
  const session = toPublicSession(SEED_USERS[0], true);
  assert.equal('passwordHash' in session, false);
});
