import React from 'react';
import { motion } from 'framer-motion';

export const StadiumHeroBackdrop: React.FC = () => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      {/* Deep atmosphere gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 50% 100%, rgba(0, 230, 118, 0.16), transparent 65%), radial-gradient(ellipse 65% 50% at 15% 10%, rgba(139, 92, 246, 0.24), transparent 60%), radial-gradient(ellipse 55% 45% at 88% 12%, rgba(245, 185, 66, 0.14), transparent 60%), linear-gradient(180deg, #060b19 0%, #091224 55%, #071915 100%)',
        }}
      />

      {/* Animated SVG Floodlight Beams & Stadium Bowl */}
      <svg
        viewBox="0 0 1200 460"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full opacity-75"
      >
        <defs>
          <linearGradient id="beamLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="35%" stopColor="rgba(167,139,250,0.12)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </linearGradient>
          <linearGradient id="beamRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="35%" stopColor="rgba(0,230,118,0.14)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </linearGradient>
          <linearGradient id="ledRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#00e676" />
            <stop offset="100%" stopColor="#f5b942" />
          </linearGradient>
          <radialGradient id="turfGlow" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="rgba(0, 230, 118, 0.34)" />
            <stop offset="65%" stopColor="rgba(14, 76, 46, 0.25)" />
            <stop offset="100%" stopColor="rgba(4, 7, 15, 0)" />
          </radialGradient>
        </defs>

        {/* Stadium Light Beams */}
        <motion.polygon
          points="140,25 45,25 420,460 720,460"
          fill="url(#beamLeft)"
          animate={{ opacity: [0.45, 0.72, 0.45] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.polygon
          points="1060,25 1155,25 780,460 480,460"
          fill="url(#beamRight)"
          animate={{ opacity: [0.55, 0.38, 0.55] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Floodlight Tower Heads */}
        {[92, 1108].map((x, idx) => (
          <g key={x}>
            <line x1={x} y1="22" x2={x} y2="250" stroke="rgba(148,163,184,0.22)" strokeWidth="4" />
            <rect
              x={x - 36}
              y="14"
              width="72"
              height="24"
              rx="4"
              fill="#0f172a"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.5"
            />
            {[0, 1, 2, 3, 4].map((dot) => (
              <motion.circle
                key={dot}
                cx={x - 24 + dot * 12}
                cy="26"
                r="3.2"
                fill={idx === 0 ? '#e9d5ff' : '#bbf7d0'}
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2.2, delay: dot * 0.15, repeat: Infinity }}
              />
            ))}
          </g>
        ))}

        {/* Stadium Tier Silhouettes */}
        <ellipse
          cx="600"
          cy="455"
          rx="620"
          ry="180"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="28"
        />
        <ellipse
          cx="600"
          cy="455"
          rx="540"
          ry="145"
          fill="none"
          stroke="url(#ledRibbon)"
          strokeWidth="2.5"
          opacity="0.7"
        />
        {/* Turf Oval */}
        <ellipse cx="600" cy="465" rx="480" ry="125" fill="url(#turfGlow)" />
        {/* Inner 30-yard dashed circle hint */}
        <ellipse
          cx="600"
          cy="465"
          rx="230"
          ry="58"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeDasharray="8 8"
          strokeWidth="1.5"
        />
        {/* Pitch strip perspective */}
        <polygon
          points="584,415 616,415 630,470 570,470"
          fill="rgba(218, 186, 128, 0.35)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
      </svg>

      {/* Subtle grid overlay */}
      <div className="absolute inset-0 bg-grid-subtle opacity-45" />
    </div>
  );
};
