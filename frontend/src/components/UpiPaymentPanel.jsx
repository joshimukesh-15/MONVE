import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Loader2, QrCode, RefreshCw, Smartphone } from 'lucide-react';
import { formatCurrency } from '../utils/cart.js';
import {
  UPI_APPS,
  UPI_HANDLE_SUGGESTIONS,
  appendUpiHandle,
  buildUpiQrPayload,
  formatCountdown,
  isValidUpiId,
} from '../utils/upi.js';
import { encodeQrMatrix } from '../utils/qr.js';

const MERCHANT_UPI_VPA = import.meta.env?.VITE_UPI_MERCHANT_VPA || '';

const UPI_TABS = [
  { id: 'apps', label: 'UPI apps' },
  { id: 'id', label: 'UPI ID' },
  { id: 'qr', label: 'Scan QR' },
];

export function UpiDemoQr({ amount = 0, refCode = 'MONVE-QR', payload, size = 180 }) {
  const qrPayload =
    payload ||
    buildUpiQrPayload({
      amount,
      ref: refCode,
      merchantVpa: MERCHANT_UPI_VPA,
    });
  const matrix = useMemo(() => encodeQrMatrix(qrPayload), [qrPayload]);
  const cellCount = matrix.length;
  const quiet = 4;
  const vb = cellCount + quiet * 2;

  return (
    <div
      className="inline-flex items-center justify-center p-2 squircle-sm bg-white border border-[var(--monve-border)] shrink-0"
      aria-label="Scannable UPI QR code"
      data-qr-payload={qrPayload}
    >
      <svg
        width={size}
        height={size}
        viewBox={`${-quiet} ${-quiet} ${vb} ${vb}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label="Scannable QR code"
      >
        <rect x={-quiet} y={-quiet} width={vb} height={vb} fill="#ffffff" />
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect key={`${r}-${c}`} x={c} y={r} width="1.02" height="1.02" fill="#000000" />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}

export function UpiPaymentPanel({
  upiMode,
  onChangeUpiMode,
  selectedAppId,
  onSelectAppId,
  upiId,
  onChangeUpiId,
  upiVerified,
  onChangeUpiVerified,
  totalAmount,
  onClearError,
}) {
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [qrNonce, setQrNonce] = useState(1);
  const [qrSeconds, setQrSeconds] = useState(300);

  // Live 5-minute countdown while Scan QR tab is open
  useEffect(() => {
    if (upiMode !== 'qr' || qrSeconds <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setQrSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [upiMode, qrSeconds]);

  const handleVerifyUpi = () => {
    const clean = upiId.trim();
    if (!isValidUpiId(clean)) {
      onChangeUpiVerified(false);
      setVerifyError('Enter a valid UPI ID such as name@okaxis.');
      return;
    }
    setVerifyError('');
    setVerifying(true);
    onClearError?.();
    // TODO: Replace simulated lookup with Razorpay/NPCI VPA verification endpoint.
    window.setTimeout(() => {
      setVerifying(false);
      onChangeUpiVerified(true);
    }, 450);
  };

  const handleRefreshQr = () => {
    setQrNonce((n) => n + 1);
    setQrSeconds(300);
    onClearError?.();
  };

  return (
    <div
      data-testid="upi-payment-panel"
      className="p-4 sm:p-5 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-border)] space-y-5"
    >
      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="UPI payment method"
        className="flex items-center gap-6 border-b border-[var(--monve-border)]"
      >
        {UPI_TABS.map((tab) => {
          const active = upiMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              data-testid={`upi-tab-${tab.id}`}
              aria-selected={active}
              onClick={() => {
                onChangeUpiMode(tab.id);
                setVerifyError('');
                onClearError?.();
              }}
              className={`relative pb-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'text-[var(--monve-text)]'
                  : 'text-[var(--monve-text-muted)] hover:text-[var(--monve-text)]'
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="checkout-upi-tab-underline"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  aria-hidden="true"
                  className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-[var(--monve-text)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Popular UPI Apps */}
      {upiMode === 'apps' && (
        <div className="space-y-3">
          <p className="text-xs text-[var(--monve-text-muted)]">
            Choose an app. You will approve {formatCurrency(totalAmount)} in the next step.
          </p>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label="Choose UPI app"
          >
            {UPI_APPS.map((app) => {
              const selected = selectedAppId === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  role="radio"
                  data-testid={`upi-app-${app.id}`}
                  aria-checked={selected}
                  onClick={() => {
                    onSelectAppId(app.id);
                    onClearError?.();
                  }}
                  className={`p-3 squircle-sm border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--monve-surface)] border-[var(--monve-text)]'
                      : 'bg-[var(--monve-surface)]/60 border-[var(--monve-border)] hover:border-[var(--monve-border-strong)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 squircle-sm border flex items-center justify-center text-xs font-semibold shrink-0 ${
                      selected
                        ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent'
                        : 'bg-[var(--monve-bg)] text-[var(--monve-text)] border-[var(--monve-border)]'
                    }`}
                  >
                    {app.short}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-medium text-[var(--monve-text)]">
                      {app.name}
                    </span>
                    <span className="block text-[11px] text-[var(--monve-text-subtle)]">
                      {app.handle}
                    </span>
                  </span>
                  {selected && (
                    <Check
                      className="w-4 h-4 text-[var(--monve-text)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[var(--monve-text-subtle)] flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Demo mode: app approval is simulated. Real UPI app deep links require Razorpay Test Mode.</span>
          </p>
        </div>
      )}

      {/* Tab 2: Manual UPI ID + Handle Suggestions + Verify */}
      {upiMode === 'id' && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor="checkout-upi-id"
              className="block text-xs font-medium text-[var(--monve-text)]"
            >
              Enter your UPI ID
            </label>
            <div className="flex gap-2">
              <input
                id="checkout-upi-id"
                data-testid="checkout-upi-input"
                type="text"
                autoComplete="off"
                placeholder="name@okaxis"
                value={upiId}
                onChange={(e) => {
                  onChangeUpiId(e.target.value);
                  onChangeUpiVerified(false);
                  if (verifyError) setVerifyError('');
                  onClearError?.();
                }}
                className="flex-1 min-w-0 px-3.5 py-2.5 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-sm text-[var(--monve-text)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)]"
              />
              <button
                type="button"
                data-testid="checkout-upi-verify-btn"
                onClick={handleVerifyUpi}
                disabled={verifying}
                className="px-4 py-2.5 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border-strong)] text-xs font-semibold text-[var(--monve-text)] hover:border-[var(--monve-accent)] transition-colors cursor-pointer shrink-0 disabled:opacity-60"
              >
                {verifying ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Checking</span>
                  </span>
                ) : upiVerified ? (
                  'Verified'
                ) : (
                  'Verify'
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {UPI_HANDLE_SUGGESTIONS.map((handle) => (
              <button
                key={handle}
                type="button"
                data-testid={`upi-handle-${handle.slice(1)}`}
                onClick={() => {
                  const nextVal = appendUpiHandle(upiId, handle);
                  onChangeUpiId(nextVal);
                  onChangeUpiVerified(false);
                  setVerifyError('');
                  onClearError?.();
                }}
                className="px-2.5 py-1 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] text-[11px] text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer"
              >
                {handle}
              </button>
            ))}
          </div>

          {verifyError && (
            <p role="alert" className="text-xs text-[var(--monve-danger)]">
              {verifyError}
            </p>
          )}

          {upiVerified && (
            <p
              data-testid="upi-verified-badge"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--monve-text)]"
            >
              <Check className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
              <span>UPI ID format verified (demo): {upiId.trim()}</span>
            </p>
          )}
        </div>
      )}

      {/* Tab 3: Scan & Pay QR Code */}
      {upiMode === 'qr' && (
        <div
          data-testid="upi-qr-panel"
          className="flex flex-col sm:flex-row items-center sm:items-start gap-5"
        >
          <UpiDemoQr amount={totalAmount} refCode={`MONVE-QR-${qrNonce}`} size={184} />

          <div className="space-y-2.5 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-sm font-medium text-[var(--monve-text)]">
              <QrCode className="w-4 h-4 text-[var(--monve-accent)]" aria-hidden="true" />
              <span>Scan with your phone camera</span>
            </div>
            <p className="text-xs text-[var(--monve-text-muted)]">
              Amount: <span className="tabular-nums font-medium text-[var(--monve-text)]">{formatCurrency(totalAmount)}</span>
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs">
              {qrSeconds > 0 ? (
                <span data-testid="upi-qr-timer" className="tabular-nums text-[var(--monve-text-muted)]">
                  Code expires in {formatCountdown(qrSeconds)}
                </span>
              ) : (
                <span className="text-[var(--monve-danger)]">Code expired</span>
              )}
              <button
                type="button"
                data-testid="upi-qr-refresh-btn"
                onClick={handleRefreshQr}
                className="inline-flex items-center gap-1 text-[var(--monve-text)] underline underline-offset-4 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>Refresh code</span>
              </button>
            </div>
            <p className="text-[11px] text-[var(--monve-text-subtle)] max-w-[34ch]">
              {isValidUpiId(MERCHANT_UPI_VPA)
                ? `Encodes UPI payment link for ${MERCHANT_UPI_VPA}.`
                : 'Real scannable QR code — encodes your order total and demo reference (no real bank debit). Set VITE_UPI_MERCHANT_VPA to scan directly with UPI apps.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
