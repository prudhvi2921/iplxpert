import React from 'react';
import { TeamId } from '../types';
import { TEAMS } from '../data/teams';

interface TeamLogoProps {
  teamId: TeamId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showGlow?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 24,
  sm: 32,
  md: 42,
  lg: 56,
  xl: 76,
};

export const TeamLogo: React.FC<TeamLogoProps> = ({
  teamId,
  size = 'md',
  showGlow = false,
  className = '',
}) => {
  const team = TEAMS[teamId];
  const px = SIZE_MAP[size];
  const fontSize = px <= 24 ? 8 : px <= 32 ? 10 : px <= 42 ? 12 : px <= 56 ? 15 : 20;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{
        width: px,
        height: px,
        filter: showGlow ? `drop-shadow(0 0 12px ${team.primaryColor}80)` : undefined,
      }}
      title={team.name}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <defs>
          <linearGradient id={`grad-${teamId}-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={team.primaryColor} />
            <stop offset="100%" stopColor={team.secondaryColor} />
          </linearGradient>
        </defs>
        {/* Outer Shield Crest */}
        <path
          d="M32 3 L57 12 L55 36 C53 48 44 57 32 61 C20 57 11 48 9 36 L7 12 Z"
          fill={`url(#grad-${teamId}-${size})`}
          stroke={team.accentColor}
          strokeWidth="2.5"
        />
        {/* Inner Accent Rim */}
        <path
          d="M32 8 L51 15 L49.5 35 C48 44.5 41 51.5 32 55 C23 51.5 16 44.5 14.5 35 L13 15 Z"
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
        />
        {/* Crown/Star motif for champions */}
        {team.titles.length > 0 && (
          <circle cx="32" cy="14" r="2.2" fill={team.accentColor} />
        )}
        {/* Team Code */}
        <text
          x="32"
          y="36"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#FFFFFF"
          fontFamily="'Space Grotesk', sans-serif"
          fontWeight="800"
          fontSize={teamId.length >= 4 ? fontSize * 0.96 : fontSize * 1.15}
          letterSpacing="0.5"
        >
          {teamId}
        </text>
      </svg>
    </div>
  );
};
