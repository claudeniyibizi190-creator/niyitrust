import { getScoreMeta } from '../lib/trustScore';

export default function TrustGauge({ score, size = 180 }) {
  const meta = getScoreMeta(score);
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75;
  const progress = Math.min(1, Math.max(0, score / 100));
  const progressLength = progress * arcLength;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          style={{ transform: 'rotate(135deg)' }}
        >
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="14"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={meta.color}
            strokeWidth="14"
            strokeDasharray={`${progressLength} ${circumference}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-bold leading-none" style={{ fontSize: size * 0.22, color: meta.color }}>
            {score}
          </span>
          <span className="text-gray-400 font-medium" style={{ fontSize: size * 0.09 }}>/ 100</span>
        </div>
      </div>
      <span
        className={`px-3 py-1 rounded-full text-sm font-semibold border ${meta.bg} ${meta.tailwind} ${meta.border}`}
      >
        {meta.label}
      </span>
    </div>
  );
}
