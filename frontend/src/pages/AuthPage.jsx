import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { MonveLogo } from '../components/MonveLogo.jsx';
import { monveApi } from '../utils/api.js';
import {
  authenticateWithPassword,
  evaluatePasswordStrength,
  findUserByIdentifier,
  generateDemoOtp,
  maskIdentifier,
  registerUser,
  resetUserPassword,
  validateEmailOrPhone,
  validateSignInForm,
} from '../utils/auth.js';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]';

function OtpSingleInput({ id, value, onChange, errorId, hintText }) {
  const hintId = `${id}-hint`;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs font-medium text-[var(--monve-text)]">
        Verification code
      </label>
      <p id={hintId} className="text-xs text-[var(--monve-text-muted)]">
        {hintText}
      </p>
      <input
        id={id}
        name="otp"
        data-testid="otp-input"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d{6}"
        maxLength={6}
        value={value}
        aria-describedby={errorId ? `${hintId} ${errorId}` : hintId}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
        required
        className="w-full h-12 px-4 text-center text-lg font-medium tabular-nums tracking-[0.42em] squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-[var(--monve-text)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
      />
    </div>
  );
}

export default function AuthPage({
  mode = 'login',
  users,
  apiOnline = false,
  onSignInSuccess,
  onRegisterUser,
  onUpdateUsers,
  onNotify,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/account';

  // Login state
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' | 'otp'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // OTP state (shared by login OTP & forgot password)
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [showResetPassword, setShowResetPassword] = useState(false);

  // Signup state
  const [signupForm, setSignupForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Forgot password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Errors
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  // Reset transient state when switching route modes
  useEffect(() => {
    setErrors({});
    setFormError('');
    setOtpSent(false);
    setOtpCode('');
    setGeneratedOtp('');
    setResendSeconds(0);
    setNewPassword('');
    setConfirmNewPassword('');
    setShowResetPassword(false);
  }, [mode, loginMethod]);

  // Resend timer countdown
  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setResendSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const strength = evaluatePasswordStrength(
    mode === 'forgot' ? newPassword : signupForm.password
  );

  const handlePasswordSignIn = async (event) => {
    event.preventDefault();
    setFormError('');
    const validation = validateSignInForm({ identifier, password });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    if (apiOnline) {
      try {
        const { user } = await monveApi.auth.login({ identifier, password });
        onSignInSuccess(user, rememberMe);
        navigate(redirectTarget, { replace: true });
      } catch (err) {
        setFormError(err.message || 'Unable to sign in.');
      }
      return;
    }
    const result = authenticateWithPassword(users, identifier, password);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    onSignInSuccess(result.user, rememberMe);
    navigate(redirectTarget, { replace: true });
  };

  const handleSendOtp = async (event) => {
    event?.preventDefault();
    setFormError('');
    const check = validateEmailOrPhone(identifier);
    if (!check.valid) {
      setErrors({ identifier: check.error });
      return;
    }
    if (apiOnline) {
      try {
        const res = await monveApi.auth.requestOtp(identifier);
        setErrors({});
        setGeneratedOtp(res.devOtp || '');
        setOtpCode('');
        setOtpSent(true);
        setResendSeconds(30);
        if (res.devOtp) {
          onNotify?.(`Demo code generated: ${res.devOtp}`, 'info');
        } else {
          onNotify?.('Verification code sent.', 'info');
        }
      } catch (err) {
        setFormError(err.message || 'Could not send verification code.');
      }
      return;
    }
    const existing = findUserByIdentifier(users, identifier);
    if (!existing) {
      setFormError('No account matches that email or mobile number. Create an account instead.');
      return;
    }
    setErrors({});
    const code = generateDemoOtp();
    setGeneratedOtp(code);
    setOtpCode('');
    setOtpSent(true);
    setResendSeconds(30);
    onNotify?.(`Demo code generated: ${code}`, 'info');
  };

  const handleVerifyOtpLogin = async (event) => {
    event.preventDefault();
    setFormError('');
    const entered = otpCode.trim();
    if (entered.length !== 6) {
      setErrors({ otp: 'Enter all 6 digits of the code.' });
      return;
    }
    if (apiOnline) {
      try {
        const { user } = await monveApi.auth.verifyOtp(identifier, entered);
        setErrors({});
        onSignInSuccess(user, rememberMe);
        navigate(redirectTarget, { replace: true });
      } catch (err) {
        setErrors({ otp: err.message || 'Incorrect verification code.' });
      }
      return;
    }
    if (entered !== generatedOtp) {
      setErrors({ otp: 'That code does not match. Check the demo code shown above.' });
      return;
    }
    const existing = findUserByIdentifier(users, identifier);
    if (!existing) {
      setFormError('Account not found.');
      return;
    }
    setErrors({});
    onSignInSuccess(existing, rememberMe);
    navigate(redirectTarget, { replace: true });
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    setFormError('');
    if (apiOnline) {
      if (signupForm.password !== signupForm.confirmPassword) {
        setErrors({ confirmPassword: 'Passwords do not match.' });
        return;
      }
      try {
        const { user } = await monveApi.auth.register({
          fullName: signupForm.fullName,
          email: signupForm.email,
          phone: signupForm.phone,
          password: signupForm.password,
        });
        setErrors({});
        onRegisterUser(users, user);
        navigate(redirectTarget, { replace: true });
      } catch (err) {
        setFormError(err.message || 'Unable to create account.');
      }
      return;
    }
    const result = registerUser(users, signupForm);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    onRegisterUser(result.users, result.user);
    navigate(redirectTarget, { replace: true });
  };

  const handleResetPasswordSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const entered = otpCode.trim();
    const nextErrors = {};
    if (entered.length !== 6) {
      nextErrors.otp = 'Enter all 6 digits of the code.';
    } else if (!apiOnline && entered !== generatedOtp) {
      nextErrors.otp = 'Enter the matching 6-digit demo code.';
    }
    if (newPassword.length < 8) {
      nextErrors.newPassword = 'Use at least 8 characters.';
    }
    if (confirmNewPassword !== newPassword) {
      nextErrors.confirmNewPassword = 'Passwords do not match.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    if (apiOnline) {
      try {
        await monveApi.auth.resetPassword({
          identifier,
          code: entered,
          newPassword,
        });
        onNotify?.('Password updated. Sign in with your new password.');
        navigate('/login', { replace: true });
      } catch (err) {
        if (err.code === 'INVALID_OTP' || err.code === 'OTP_EXPIRED' || err.code === 'OTP_LOCKED') {
          setErrors((prev) => ({ ...prev, otp: err.message || 'Incorrect verification code.' }));
          return;
        }
        setFormError(err.message || 'Unable to reset password.');
      }
      return;
    }
    const res = resetUserPassword(users, identifier, newPassword);
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    onUpdateUsers(res.users);
    onNotify?.('Password updated. Sign in with your new password.');
    navigate('/login', { replace: true });
  };

  const fillDemo = (email, pass) => {
    setLoginMethod('password');
    setIdentifier(email);
    setPassword(pass);
    setErrors({});
    setFormError('');
  };

  const pageHeading =
    mode === 'signup'
      ? 'Create account'
      : mode === 'forgot'
      ? 'Reset password'
      : 'Sign in';

  return (
    <div className="bg-[var(--monve-bg)] text-[var(--monve-text)] min-h-[72vh] py-16 md:py-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Calm Editorial Context */}
        <div className="hidden lg:flex lg:col-span-5 flex-col gap-6 pt-4">
          <MonveLogo variant="mark" height={40} className="w-10 h-10" />
          <h1 className="font-serif-display text-5xl font-semibold leading-[1.04] text-[var(--monve-text)]">
            {pageHeading}
          </h1>
          <p className="text-base text-[var(--monve-text-muted)] leading-relaxed max-w-[40ch]">
            Manage orders, saved addresses, wishlists and size preferences across
            shoes, clothing and headphones.
          </p>

          <div className="pt-6 border-t border-[var(--monve-border)] space-y-3 text-sm text-[var(--monve-text-muted)] max-w-[40ch]">
            <p>Sign in with your email address or 10-digit mobile number.</p>
            <p>Use a password or a one-time code with resend protection.</p>
            {/* TODO: Replace demo auth state with backend JWT cookies before production launch. */}
            <p className="text-xs text-[var(--monve-text-subtle)]">
              Frontend demo session stored locally in your browser.
            </p>
          </div>
        </div>

        {/* Right Focused Form Column */}
        <div className="lg:col-span-7 w-full max-w-[440px] mx-auto lg:mx-0 lg:ml-auto space-y-8">
          <div className="space-y-3 lg:hidden">
            <MonveLogo variant="mark" height={36} className="w-9 h-9" />
            <h1 className="font-serif-display text-4xl font-semibold text-[var(--monve-text)]">
              {pageHeading}
            </h1>
            <p className="text-sm text-[var(--monve-text-muted)]">
              Use email or mobile number.
            </p>
          </div>

          {/* Login Method Tabs (Password vs OTP) */}
          {mode === 'login' && (
            <div
              role="tablist"
              aria-label="Sign-in method"
              className="flex items-center gap-6 border-b border-[var(--monve-border)]"
            >
              <button
                type="button"
                role="tab"
                data-testid="auth-tab-password"
                aria-selected={loginMethod === 'password'}
                onClick={() => setLoginMethod('password')}
                className={`pb-3 text-sm border-b-2 transition-colors cursor-pointer ${
                  loginMethod === 'password'
                    ? 'border-[var(--monve-text)] text-[var(--monve-text)] font-medium'
                    : 'border-transparent text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                }`}
              >
                Password
              </button>
              <button
                type="button"
                role="tab"
                data-testid="auth-tab-otp"
                aria-selected={loginMethod === 'otp'}
                onClick={() => setLoginMethod('otp')}
                className={`pb-3 text-sm border-b-2 transition-colors cursor-pointer ${
                  loginMethod === 'otp'
                    ? 'border-[var(--monve-text)] text-[var(--monve-text)] font-medium'
                    : 'border-transparent text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
                }`}
              >
                OTP code
              </button>
            </div>
          )}

          {/* Inline Form Error */}
          {formError && (
            <p
              data-testid="auth-form-error"
              role="alert"
              className="text-sm text-[var(--monve-danger)] pb-2 border-b border-[var(--monve-border)]"
            >
              {formError}
            </p>
          )}

          {/* MODE: LOGIN WITH PASSWORD */}
          {mode === 'login' && loginMethod === 'password' && (
            <form onSubmit={handlePasswordSignIn} noValidate className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-medium text-[var(--monve-text)]"
                >
                  Email or mobile number
                </label>
                <input
                  id="login-identifier"
                  data-testid="login-identifier-input"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }));
                  }}
                  className={INPUT_CLASS}
                />
                {errors.identifier && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.identifier}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-[var(--monve-text)]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] hover:underline underline-offset-4"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    data-testid="login-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.password}</p>
                )}
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs text-[var(--monve-text-muted)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[var(--monve-accent)] cursor-pointer"
                />
                <span>Keep me signed in</span>
              </label>

              <button
                type="submit"
                data-testid="login-submit-btn"
                className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Sign in
              </button>

              {/* Demo Customer Helper */}
              <div className="pt-5 border-t border-[var(--monve-border)] space-y-2.5">
                <p className="text-xs text-[var(--monve-text-subtle)]">
                  Demo account (local browser session)
                </p>
                <div className="flex flex-wrap gap-4 text-xs">
                  <button
                    type="button"
                    data-testid="fill-demo-customer"
                    onClick={() => fillDemo('aarav@monve.studio', 'Monve@123')}
                    className="text-[var(--monve-text)] underline underline-offset-4 hover:text-[var(--monve-accent)] cursor-pointer"
                  >
                    Fill customer demo
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* MODE: LOGIN WITH OTP */}
          {mode === 'login' && loginMethod === 'otp' && !otpSent && (
            <form onSubmit={handleSendOtp} noValidate className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="otp-identifier"
                  className="block text-xs font-medium text-[var(--monve-text)]"
                >
                  Email or mobile number
                </label>
                <input
                  id="otp-identifier"
                  data-testid="otp-identifier-input"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier) setErrors({});
                  }}
                  className={INPUT_CLASS}
                />
                {errors.identifier && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.identifier}</p>
                )}
              </div>

              <button
                type="submit"
                data-testid="send-otp-btn"
                className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Send OTP
              </button>

              <p className="text-xs text-[var(--monve-text-subtle)]">
                Try aarav@monve.studio or 9820144102 to test OTP sign-in.
              </p>
            </form>
          )}

          {mode === 'login' && loginMethod === 'otp' && otpSent && (
            <form onSubmit={handleVerifyOtpLogin} noValidate className="space-y-5">
              <div className="space-y-1 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setErrors({});
                  }}
                  className="text-xs text-[var(--monve-text-muted)] underline underline-offset-4 hover:text-[var(--monve-text)] cursor-pointer"
                >
                  Change email or mobile
                </button>
              </div>

              {generatedOtp && (
                <p
                  data-testid="demo-otp-code"
                  className="text-xs text-[var(--monve-accent)] tabular-nums"
                >
                  Demo OTP: {generatedOtp}
                </p>
              )}

              <div className="space-y-2">
                <OtpSingleInput
                  id="login-otp-input"
                  value={otpCode}
                  onChange={(next) => {
                    setOtpCode(next);
                    if (errors.otp) setErrors((prev) => ({ ...prev, otp: '' }));
                  }}
                  hintText={`Enter the 6-digit code sent to ${maskIdentifier(identifier)}.`}
                  errorId={errors.otp ? 'otp-login-error' : undefined}
                />
                {errors.otp && (
                  <p id="otp-login-error" role="alert" className="text-xs text-[var(--monve-danger)]">
                    {errors.otp}
                  </p>
                )}
              </div>

              <button
                type="submit"
                data-testid="verify-otp-btn"
                className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Verify and sign in
              </button>

              <div className="text-xs text-[var(--monve-text-muted)]">
                {resendSeconds > 0 ? (
                  <span className="tabular-nums">Resend code in {resendSeconds}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-[var(--monve-text)] underline underline-offset-4 cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </form>
          )}

          {/* MODE: SIGN UP */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="signup-name" className="block text-xs font-medium text-[var(--monve-text)]">
                  Full name
                </label>
                <input
                  id="signup-name"
                  data-testid="signup-name-input"
                  type="text"
                  autoComplete="name"
                  value={signupForm.fullName}
                  onChange={(e) => setSignupForm((f) => ({ ...f, fullName: e.target.value }))}
                  className={INPUT_CLASS}
                />
                {errors.fullName && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.fullName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-email" className="block text-xs font-medium text-[var(--monve-text)]">
                  Email address
                </label>
                <input
                  id="signup-email"
                  data-testid="signup-email-input"
                  type="email"
                  autoComplete="email"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm((f) => ({ ...f, email: e.target.value }))}
                  className={INPUT_CLASS}
                />
                {errors.email && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.email}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-phone" className="block text-xs font-medium text-[var(--monve-text)]">
                  Mobile number (10 digits)
                </label>
                <input
                  id="signup-phone"
                  data-testid="signup-phone-input"
                  type="tel"
                  autoComplete="tel"
                  value={signupForm.phone}
                  onChange={(e) => setSignupForm((f) => ({ ...f, phone: e.target.value }))}
                  className={INPUT_CLASS}
                />
                {errors.phone && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.phone}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-password" className="block text-xs font-medium text-[var(--monve-text)]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    data-testid="signup-password-input"
                    type={showSignupPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={signupForm.password}
                    onChange={(e) => setSignupForm((f) => ({ ...f, password: e.target.value }))}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword((prev) => !prev)}
                    aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] cursor-pointer"
                  >
                    {showSignupPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Live Password Strength Bar */}
                {signupForm.password && (
                  <div className="pt-1 space-y-1">
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          className={`h-[2px] ${
                            strength.score >= seg
                              ? strength.score <= 1
                                ? 'bg-[var(--monve-danger)]'
                                : 'bg-[var(--monve-accent)]'
                              : 'bg-[var(--monve-border)]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-[var(--monve-text-muted)]">
                      Strength: {strength.label}
                    </p>
                  </div>
                )}

                {errors.password && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.password}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="signup-confirm" className="block text-xs font-medium text-[var(--monve-text)]">
                  Confirm password
                </label>
                <input
                  id="signup-confirm"
                  data-testid="signup-confirm-input"
                  type={showSignupPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={signupForm.confirmPassword}
                  onChange={(e) => setSignupForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                  className={INPUT_CLASS}
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                data-testid="signup-submit-btn"
                className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Create account
              </button>
            </form>
          )}

          {/* MODE: FORGOT PASSWORD */}
          {mode === 'forgot' && !otpSent && (
            <form onSubmit={handleSendOtp} noValidate className="space-y-5">
              <p className="text-sm text-[var(--monve-text-muted)]">
                Enter your registered email or mobile number and we will generate a
                6-digit verification code.
              </p>
              <div className="space-y-1.5">
                <label htmlFor="forgot-identifier" className="block text-xs font-medium text-[var(--monve-text)]">
                  Email or mobile number
                </label>
                <input
                  id="forgot-identifier"
                  data-testid="forgot-identifier-input"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier) setErrors({});
                  }}
                  className={INPUT_CLASS}
                />
                {errors.identifier && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.identifier}</p>
                )}
              </div>
              <button
                type="submit"
                className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Send reset code
              </button>
            </form>
          )}

          {mode === 'forgot' && otpSent && (
            <form onSubmit={handleResetPasswordSubmit} noValidate className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode('');
                  setErrors({});
                }}
                className="text-xs text-[var(--monve-text-muted)] underline underline-offset-4 hover:text-[var(--monve-text)] cursor-pointer"
              >
                Change email or mobile
              </button>

              {generatedOtp && (
                <p
                  data-testid="demo-otp-code"
                  className="text-xs text-[var(--monve-accent)] tabular-nums"
                >
                  Demo OTP: {generatedOtp}
                </p>
              )}

              <div className="space-y-2">
                <OtpSingleInput
                  id="forgot-otp-input"
                  value={otpCode}
                  onChange={(next) => {
                    setOtpCode(next);
                    if (errors.otp) setErrors((prev) => ({ ...prev, otp: '' }));
                  }}
                  hintText={`Enter the 6-digit code sent to ${maskIdentifier(identifier)}.`}
                  errorId={errors.otp ? 'forgot-otp-error' : undefined}
                />
                {errors.otp && (
                  <p id="forgot-otp-error" role="alert" className="text-xs text-[var(--monve-danger)]">
                    {errors.otp}
                  </p>
                )}
              </div>

              <div className="text-xs text-[var(--monve-text-muted)]">
                {resendSeconds > 0 ? (
                  <span className="tabular-nums">Resend code in {resendSeconds}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-[var(--monve-text)] underline underline-offset-4 cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reset-new-password" className="block text-xs font-medium text-[var(--monve-text)]">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="reset-new-password"
                    name="new-password"
                    type={showResetPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: '' }));
                    }}
                    className={`${INPUT_CLASS} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword((prev) => !prev)}
                    aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] cursor-pointer"
                  >
                    {showResetPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.newPassword}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reset-confirm-password" className="block text-xs font-medium text-[var(--monve-text)]">
                  Confirm new password
                </label>
                <input
                  id="reset-confirm-password"
                  name="confirm-new-password"
                  type={showResetPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => {
                    setConfirmNewPassword(e.target.value);
                    if (errors.confirmNewPassword) {
                      setErrors((prev) => ({ ...prev, confirmNewPassword: '' }));
                    }
                  }}
                  className={INPUT_CLASS}
                />
                {errors.confirmNewPassword && (
                  <p className="text-xs text-[var(--monve-danger)]">{errors.confirmNewPassword}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-sm font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Update password
              </button>
            </form>
          )}

          {/* Bottom Mode Switcher */}
          <div className="pt-6 border-t border-[var(--monve-border)] text-xs text-[var(--monve-text-muted)] space-y-2">
            {mode === 'login' ? (
              <p>
                New to MONVE?{' '}
                <Link
                  to="/signup"
                  className="text-[var(--monve-text)] font-medium underline underline-offset-4 hover:text-[var(--monve-accent)]"
                >
                  Create an account
                </Link>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-[var(--monve-text)] font-medium underline underline-offset-4 hover:text-[var(--monve-accent)]"
                >
                  Sign in
                </Link>
              </p>
            )}
            {/* TODO: link Privacy and Terms once policy pages exist. */}
            <p className="text-[var(--monve-text-subtle)]">
              By continuing, you agree to the MONVE Terms and Privacy policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
