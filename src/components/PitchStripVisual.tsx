import React from 'react';
import { motion } from 'framer-motion';
import { PitchAnalysisReport } from '../types';

interface PitchStripVisualProps {
  report: PitchAnalysisReport;
}

const SURFACE_THEME: Record<
  string,
  { base: string; accent: string; cracks: number; grass: number }
> = {
  Green: { base: '#4d7c46', accent: '#6ea562', cracks: 0.1, grass: 0.85 },
  Dry: { base: '#b9935c', accent: '#d6b27c', cracks: 0.75, grass: 0.12 },
  Turning: { base: '#a57f4b', accent: '#c59d65', cracks: 0.9, grass: 0.08 },
  Slow: { base: '#8e7d63', accent: '#aba084', cracks: 0.65, grass: 0.2 },
  Bouncy: { base: '#bd8356', accent: '#d9a072', cracks: 0.22, grass: 0.35 },
  'Flat Batting': { base: '#d4b483', accent: '#e5cc9f', cracks: 0.12, grass: 0.22 },
  Balanced: { base: '#b89b6d', accent: '#d1b588', cracks: 0.35, grass: 0.38 },
};

export const PitchStripVisual: React.FC<PitchStripVisualProps> = ({ report }) => {
  const theme = SURFACE_THEME[report.pitchType] ?? SURFACE_THEME.Balanced;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-white/10 p-5 field-grass">
      <div className="flex items-center justify-between mb-3 text-xs">
        <span className="px-2.5 py-1 rounded-full bg-obsidian-950/80 border border-white/10 font-mono text-slate-200">
          22 Yards · {report.stadium.soilType}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-obsidian-950/80 border border-white/10 font-semibold text-volt-400">
          {report.pitchType} Surface
        </span>
      </div>

      {/* Horizontal Cricket Pitch Strip */}
      <div className="relative mx-auto w-full h-36 sm:h-40 rounded-xl border border-white/25 overflow-hidden shadow-2xl">
        <motion.div
          key={`${report.stadium.id}-${report.pitchType}`}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45 }}
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, ${theme.base} 0%, ${theme.accent} 48%, ${theme.base} 100%)`,
          }}
        />

        {/* Grass blades pattern */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
          {Array.from({ length: 28 }).map((_, i) => (
            <line
              key={`g-${i}`}
              x1={`${(i * 3.8 + 1) % 100}%`}
              y1={`${(i * 19) % 88}%`}
              x2={`${(i * 3.8 + 2.2) % 100}%`}
              y2={`${((i * 19) % 88) + 10}%`}
              stroke="rgba(36, 98, 36, 0.75)"
              strokeWidth="1.5"
              opacity={theme.grass}
            />
          ))}
          {/* Surface cracks / spin turn zones */}
          {Array.from({ length: 18 }).map((_, i) => (
            <path
              key={`c-${i}`}
              d={`M ${(i * 5.7 + 8) % 92}% ${(i * 23 + 12) % 80}% l ${8 + (i % 4) * 5} ${
                (i % 2 === 0 ? 1 : -1) * 9
              }`}
              stroke="rgba(54, 34, 15, 0.55)"
              strokeWidth="1.3"
              fill="none"
              opacity={theme.cracks}
            />
          ))}
        </svg>

        {/* Good-Length Spin/Seam Zone Heatmaps */}
        <motion.div
          animate={{ opacity: [0.35, 0.65, 0.35] }}
          transition={{ duration: 2.6, repeat: Infinity }}
          className="absolute top-1/2 -translate-y-1/2 left-[24%] w-24 h-20 rounded-full blur-xl pointer-events-none"
          style={{
            background:
              report.expectedAssistance === 'Spinners'
                ? 'rgba(139, 92, 246, 0.65)'
                : report.expectedAssistance === 'Fast Bowlers'
                ? 'rgba(56, 189, 248, 0.65)'
                : 'rgba(0, 230, 118, 0.5)',
          }}
        />
        <motion.div
          animate={{ opacity: [0.3, 0.55, 0.3] }}
          transition={{ duration: 2.6, delay: 1.1, repeat: Infinity }}
          className="absolute top-1/2 -translate-y-1/2 right-[24%] w-24 h-20 rounded-full blur-xl pointer-events-none"
          style={{
            background:
              report.expectedAssistance === 'Spinners'
                ? 'rgba(139, 92, 246, 0.65)'
                : report.expectedAssistance === 'Fast Bowlers'
                ? 'rgba(56, 189, 248, 0.65)'
                : 'rgba(0, 230, 118, 0.5)',
          }}
        />

        {/* Popping Creases & Stumps */}
        <div className="absolute inset-y-4 left-[11%] w-0.5 bg-white/85" />
        <div className="absolute inset-y-4 right-[11%] w-0.5 bg-white/85" />
        <div className="absolute top-1/2 -translate-y-1/2 left-[7%] flex flex-col gap-1.5">
          {[0, 1, 2].map((s) => (
            <span key={s} className="w-2 h-2 rounded-full bg-gold-400 shadow border border-obsidian-950" />
          ))}
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 right-[7%] flex flex-col gap-1.5">
          {[0, 1, 2].map((s) => (
            <span key={s} className="w-2 h-2 rounded-full bg-gold-400 shadow border border-obsidian-950" />
          ))}
        </div>

        {/* Center Callout */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="px-3 py-1 rounded-full bg-obsidian-950/75 border border-white/15 backdrop-blur-sm text-[11px] font-semibold text-white">
            Assistance: <span className="text-volt-400">{report.expectedAssistance}</span>
          </div>
        </div>
      </div>

      {/* Live Dew / Par footer */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <div className="bg-obsidian-950/75 border border-white/10 rounded-xl px-3 py-2 text-center">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Par 1st Inn</div>
          <div className="stat-num text-base font-bold text-white">{report.projectedParFirst}</div>
        </div>
        <div className="bg-obsidian-950/75 border border-white/10 rounded-xl px-3 py-2 text-center">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Dew Factor</div>
          <div
            className={`text-base font-bold ${
              report.dewFactor === 'High'
                ? 'text-sky-400'
                : report.dewFactor === 'Moderate'
                ? 'text-gold-400'
                : 'text-volt-400'
            }`}
          >
            {report.dewFactor} ({report.dewPct}%)
          </div>
        </div>
        <div className="bg-obsidian-950/75 border border-white/10 rounded-xl px-3 py-2 text-center">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Confidence</div>
          <div className="stat-num text-base font-bold text-royal-400">{report.confidencePct}%</div>
        </div>
      </div>
    </div>
  );
};
