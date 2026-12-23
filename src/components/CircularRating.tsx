import React from 'react';
import { motion } from 'framer-motion';

interface CircularRatingProps {
  value: number;
  label?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
  showSubtext?: boolean;
}

function getRatingColor(value: number): string {
  if (value >= 88) return '#00e676';
  if (value >= 80) return '#38bdf8';
  if (value >= 72) return '#f5b942';
  return '#fb7185';
}

export const CircularRating: React.FC<CircularRatingProps> = ({
  value,
  label,
  size = 76,
  strokeWidth = 6,
  color,
  showSubtext = true,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const strokeColor = color ?? getRatingColor(clamped);

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: `drop-shadow(0 0 6px ${strokeColor}66)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-mono font-bold leading-none tabular-nums text-white"
            style={{ fontSize: size * 0.27 }}
          >
            {clamped}
          </span>
          {showSubtext && size >= 64 && (
            <span className="text-[9px] font-medium text-slate-400 mt-0.5">/100</span>
          )}
        </div>
      </div>
      {label && (
        <span className="text-[11px] font-medium text-slate-300 text-center leading-tight max-w-[84px]">
          {label}
        </span>
      )}
    </div>
  );
};
