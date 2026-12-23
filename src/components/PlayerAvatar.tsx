import React from 'react';
import { Player, SeasonId } from '../types';
import { TEAMS } from '../data/teams';
import { getPlayerTeam } from '../data/players';

interface PlayerAvatarProps {
  player: Player;
  season?: SeasonId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showJersey?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-xs rounded-xl',
  md: 'w-12 h-12 text-sm rounded-xl',
  lg: 'w-16 h-16 text-lg rounded-2xl',
  xl: 'w-20 h-20 text-2xl rounded-2xl',
};

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  player,
  season = '2027',
  size = 'md',
  showJersey = true,
}) => {
  const team = TEAMS[getPlayerTeam(player, season)];
  const initials = player.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      className={`relative shrink-0 inline-flex items-center justify-center font-display font-extrabold text-white select-none overflow-hidden border ${SIZE_CLASSES[size]}`}
      style={{
        background: `linear-gradient(145deg, ${team.primaryColor} 0%, ${team.secondaryColor} 100%)`,
        borderColor: `${team.accentColor}88`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), 0 6px 16px rgba(0,0,0,0.4)`,
      }}
    >
      {/* Jersey diagonal stripe motif */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `linear-gradient(135deg, transparent 35%, ${team.accentColor} 35%, ${team.accentColor} 48%, transparent 48%)`,
        }}
      />
      <span className="relative z-10 tracking-tight drop-shadow-sm">{initials}</span>
      {showJersey && (size === 'md' || size === 'lg' || size === 'xl') && (
        <span
          className="absolute bottom-0.5 right-1 text-[9px] font-mono font-bold opacity-85"
          style={{ color: team.accentColor }}
        >
          #{player.jerseyNumber}
        </span>
      )}
    </div>
  );
};
