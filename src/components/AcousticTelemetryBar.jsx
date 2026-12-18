import { TELEMETRY_METRICS } from '../data/landing.js';

export function AcousticTelemetryBar() {
  return (
    <section
      aria-label="Acoustic Telemetry"
      className="bg-[#0D0D0D] border-y border-white/14"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/14">
        {TELEMETRY_METRICS.map((item) => (
          <div key={item.caption} className="py-6 sm:px-7 first:sm:pl-0 last:sm:pr-0">
            <div className="font-mono-tabular text-[26px] md:text-[28px] font-medium tracking-tight text-[#FFFFFF]">
              {item.metric}
            </div>
            <div className="text-[13px] text-[#B2B2B2] mt-1.5">
              {item.caption}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
