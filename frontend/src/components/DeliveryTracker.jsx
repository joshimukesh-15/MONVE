import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Box,
  Check,
  ChevronDown,
  Copy,
  Home,
  Package,
  Truck,
} from 'lucide-react';
import { ORDER_STATUS_STEPS, estimateDeliveryByPincode } from '../utils/commerce.js';

const STAGE_META = {
  Placed: {
    icon: Package,
    summary: 'Order confirmed and stock reserved for your items.',
    upcoming: 'Waiting for order confirmation.',
  },
  Packed: {
    icon: Box,
    summary: 'Items inspected, packed, and prepared for courier pickup.',
    upcoming: 'Scheduled after order confirmation.',
  },
  Shipped: {
    icon: Truck,
    summary: 'Handed to the courier and in transit to your destination.',
    upcoming: 'Tracking updates will appear once dispatched.',
  },
  Delivered: {
    icon: Home,
    summary: 'Order delivered to your shipping address.',
    upcoming: 'Final handover at your delivery address.',
  },
};

function formatDateTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function DeliveryTracker({ order }) {
  const prefersReducedMotion = useReducedMotion();
  const currentIdx = Math.max(0, ORDER_STATUS_STEPS.indexOf(order.status));
  const isSpecialState =
    order.status === 'Cancelled' || order.status === 'Return Requested';

  const [selectedStage, setSelectedStage] = useState(
    isSpecialState ? 'Placed' : order.status
  );
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copiedTracking, setCopiedTracking] = useState(false);

  // Follow order updates (e.g. when user clicks "Advance status" or picks another order)
  useEffect(() => {
    setSelectedStage(isSpecialState ? 'Placed' : order.status);
    setCopiedTracking(false);
  }, [order.id, order.status, isSpecialState]);

  const historyByStatus = new Map();
  const historyList = Array.isArray(order.statusHistory) ? order.statusHistory : [];
  for (const entry of historyList) {
    if (entry?.status) {
      historyByStatus.set(entry.status, entry.date);
    }
  }

  const etaInfo = order.address?.postalCode
    ? estimateDeliveryByPincode(order.address.postalCode)
    : null;
  const deliveredDate = historyByStatus.get('Delivered');

  const progressRatio =
    ORDER_STATUS_STEPS.length > 1 ? currentIdx / (ORDER_STATUS_STEPS.length - 1) : 0;

  const activeIdx = Math.max(0, ORDER_STATUS_STEPS.indexOf(selectedStage));
  const stageMeta = STAGE_META[selectedStage] || STAGE_META.Placed;
  const stageTimestamp = historyByStatus.get(selectedStage);
  const stageCompleted = !isSpecialState && activeIdx <= currentIdx;
  const stageIsCurrent = !isSpecialState && activeIdx === currentIdx;

  const handleCopyTracking = async () => {
    if (!order.trackingId) return;
    try {
      await navigator.clipboard?.writeText(order.trackingId);
    } catch {
      // Fallback: silent copy state feedback when clipboard permission unavailable
    }
    setCopiedTracking(true);
    window.setTimeout(() => setCopiedTracking(false), 1800);
  };

  const arrivalHeadline = isSpecialState
    ? order.status
    : order.status === 'Delivered' && deliveredDate
    ? `Delivered ${formatDateTime(deliveredDate)}`
    : etaInfo?.valid
    ? `Estimated delivery ${etaInfo.etaLabel}`
    : `Current stage: ${order.status}`;

  return (
    <div
      data-testid="delivery-tracker"
      className="p-5 sm:p-6 squircle-card bg-[var(--monve-bg)] border border-[var(--monve-border)] space-y-6"
    >
      {/* Tracker Header: Arrival Summary + Copyable Tracking ID */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs text-[var(--monve-text-subtle)]">
            Delivery tracker
          </p>
          <h3
            data-testid="tracker-arrival-headline"
            className="text-base font-semibold text-[var(--monve-text)]"
          >
            {arrivalHeadline}
          </h3>
          {!isSpecialState && order.status !== 'Delivered' && order.address?.city && (
            <p className="text-xs text-[var(--monve-text-muted)]">
              Destination: {order.address.city}
              {etaInfo?.valid ? `, ${etaInfo.zone}` : ''}
            </p>
          )}
        </div>

        {order.trackingId && (
          <button
            type="button"
            data-testid="tracker-copy-btn"
            onClick={handleCopyTracking}
            className="inline-flex items-center gap-2 px-3 py-1.5 squircle-btn bg-[var(--monve-surface)] border border-[var(--monve-border)] text-xs text-[var(--monve-text)] hover:border-[var(--monve-border-strong)] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span className="tabular-nums">{order.trackingId}</span>
            {copiedTracking ? (
              <Check className="w-3.5 h-3.5 text-[var(--monve-accent)]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[var(--monve-text-muted)]" aria-hidden="true" />
            )}
            <span className="sr-only">
              {copiedTracking ? 'Tracking ID copied' : 'Copy tracking ID'}
            </span>
          </button>
        )}
      </div>

      {/* Special State Banner vs Interactive Progress Rail */}
      {isSpecialState ? (
        <div className="p-4 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border-strong)] space-y-1 text-xs">
          <p className="font-semibold text-[var(--monve-text)]">{order.status}</p>
          <p className="text-[var(--monve-text-muted)]">
            Reason: {order.cancelReason || order.returnReason || 'No reason provided'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Interactive Horizontal Rail */}
          <div className="relative pt-1">
            {/* Base track line */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute left-[12.5%] right-[12.5%] top-[22px] h-[2px] bg-[var(--monve-border)]"
            />
            {/* Animated progress fill */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ scaleX: progressRatio }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
              }
              style={{ transformOrigin: '0% 50%' }}
              className="hidden sm:block absolute left-[12.5%] right-[12.5%] top-[22px] h-[2px] bg-[var(--monve-text)]"
            />

            <ol
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10"
              aria-label="Shipment progress steps"
            >
              {ORDER_STATUS_STEPS.map((stepName, idx) => {
                const Icon = STAGE_META[stepName]?.icon || Package;
                const completed = idx <= currentIdx;
                const isCurrent = idx === currentIdx;
                const isSelected = selectedStage === stepName;

                return (
                  <li key={stepName} className="flex justify-center">
                    <button
                      type="button"
                      data-testid={`tracker-step-${stepName.toLowerCase()}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedStage(stepName)}
                      className="group w-full flex flex-col items-center gap-2 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--monve-accent)] squircle-sm"
                    >
                      <span className="relative flex items-center justify-center w-9 h-9">
                        {isCurrent && !prefersReducedMotion && (
                          <motion.span
                            aria-hidden="true"
                            initial={{ scale: 0.9, opacity: 0.45 }}
                            animate={{ scale: 1.45, opacity: 0 }}
                            transition={{
                              duration: 1.9,
                              repeat: Infinity,
                              ease: 'easeOut',
                            }}
                            className="absolute inset-0 rounded-full border border-[var(--monve-text)]"
                          />
                        )}
                        <span
                          className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                            completed
                              ? 'bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] border-transparent'
                              : 'bg-[var(--monve-surface)] text-[var(--monve-text-subtle)] border-[var(--monve-border-strong)] group-hover:border-[var(--monve-text)]'
                          } ${
                            isSelected
                              ? 'ring-2 ring-offset-2 ring-[var(--monve-accent)] ring-offset-[var(--monve-bg)]'
                              : ''
                          }`}
                        >
                          {completed && idx < currentIdx ? (
                            <Check className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          )}
                        </span>
                      </span>

                      <span
                        className={`text-xs transition-colors ${
                          isSelected || completed
                            ? 'font-semibold text-[var(--monve-text)]'
                            : 'text-[var(--monve-text-subtle)] group-hover:text-[var(--monve-text)]'
                        }`}
                      >
                        {stepName}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Selected Stage Detail Card */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${order.id}-${selectedStage}-${order.status}`}
              data-testid="tracker-stage-detail"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="p-4 squircle-sm bg-[var(--monve-surface)] border border-[var(--monve-border)] space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--monve-text)]">
                  {selectedStage}
                  {stageIsCurrent ? ' (Current stage)' : stageCompleted ? ' (Completed)' : ' (Upcoming)'}
                </span>
                <span className="tabular-nums text-[var(--monve-text-subtle)]">
                  {stageTimestamp ? formatDateTime(stageTimestamp) : 'Pending'}
                </span>
              </div>
              <p className="text-xs text-[var(--monve-text-muted)] leading-relaxed">
                {stageCompleted ? stageMeta.summary : stageMeta.upcoming}
              </p>
              {selectedStage === 'Delivered' && stageCompleted && order.address?.city && (
                <p className="text-xs text-[var(--monve-text-subtle)]">
                  Delivered to {order.address.city}
                  {order.address.postalCode ? `, ${order.address.postalCode}` : ''}.
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Collapsible Real Status History Log */}
      {historyList.length > 0 && (
        <div className="pt-2 border-t border-[var(--monve-border)]">
          <button
            type="button"
            data-testid="tracker-history-toggle"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--monve-text-muted)] hover:text-[var(--monve-text)] transition-colors cursor-pointer"
          >
            <span>{historyOpen ? 'Hide shipment history' : 'View shipment history'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                historyOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {historyOpen && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <ol
                  data-testid="tracker-history-list"
                  className="mt-3 ml-2 pl-4 border-l border-[var(--monve-border-strong)] space-y-3"
                >
                  {[...historyList].reverse().map((entry, idx) => (
                    <li key={`${entry.status}-${entry.date}-${idx}`} className="relative text-xs">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[20.5px] top-1.5 w-2 h-2 rounded-full ${
                          idx === 0 ? 'bg-[var(--monve-text)]' : 'bg-[var(--monve-border-strong)]'
                        }`}
                      />
                      <p className="font-medium text-[var(--monve-text)]">{entry.status}</p>
                      <p className="tabular-nums text-[var(--monve-text-subtle)]">
                        {formatDateTime(entry.date)}
                      </p>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* TODO: Replace local statusHistory with live courier webhook scans once integrated. */}
    </div>
  );
}
