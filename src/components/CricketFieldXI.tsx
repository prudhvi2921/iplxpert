import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, Globe, Shield, ArrowLeftRight } from 'lucide-react';
import { GeneratedXIResult, PitchAnalysisReport, Player, SeasonId } from '../types';
import { TEAMS } from '../data/teams';

interface CricketFieldXIProps {
  result: GeneratedXIResult;
  pitchReport: PitchAnalysisReport;
  season: SeasonId;
  onSelectPlayer: (player: Player) => void;
  onDropSwap?: (outgoingId: string, incomingId: string) => void;
}

const PITCH_STRIP_COLORS: Record<string, string> = {
  Green: 'linear-gradient(180deg, #4b7f48 0%, #619655 50%, #4b7f48 100%)',
  Dry: 'linear-gradient(180deg, #b89867 0%, #cfb07e 50%, #a88758 100%)',
  Turning: 'linear-gradient(180deg, #a88656 0%, #c09e69 50%, #99794b 100%)',
  Slow: 'linear-gradient(180deg, #9c8867 0%, #b39f7d 50%, #8c7a5c 100%)',
  Bouncy: 'linear-gradient(180deg, #c28e64 0%, #d4a176 50%, #b48056 100%)',
  'Flat Batting': 'linear-gradient(180deg, #d1b588 0%, #dfc599 50%, #c7a97a 100%)',
  Balanced: 'linear-gradient(180deg, #bfa273 0%, #cfb283 50%, #b09365 100%)',
};

export const CricketFieldXI: React.FC<CricketFieldXIProps> = ({
  result,
  pitchReport,
  season,
  onSelectPlayer,
  onDropSwap,
}) => {
  const team = TEAMS[result.teamId];
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const posMap = new Map(result.fieldPositions.map((fp) => [fp.playerId, fp]));

  return (
    <div className="relative w-full aspect-[4/4.3] sm:aspect-[1/1.02] max-h-[580px] mx-auto rounded-3xl overflow-hidden border border-white/10 shadow-2xl field-grass select-none">
      {/* Subtle Ambient Stadium Lights */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${team.primaryColor}33, transparent 55%), radial-gradient(ellipse at 50% 100%, rgba(0,230,118,0.16), transparent 60%)`,
        }}
      />

      {/* Boundary Oval Rope */}
      <div className="absolute inset-4 sm:inset-6 rounded-[50%] border-2 border-white/40 shadow-[inset_0_0_50px_rgba(0,0,0,0.45)]" />

      {/* 30-yard Inner Circle */}
      <div className="absolute inset-[22%] rounded-[50%] border border-dashed border-white/35" />

      {/* Pitch Strip (22 yards) */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 sm:w-12 h-28 sm:h-32 rounded-md border border-white/30 shadow-lg flex flex-col justify-between py-2.5 items-center"
        style={{
          background:
            PITCH_STRIP_COLORS[pitchReport.pitchType] ?? PITCH_STRIP_COLORS.Balanced,
        }}
      >
        <div className="w-6 h-0.5 bg-white/80" />
        <div className="flex flex-col items-center gap-0.5 opacity-80">
          <span className="w-0.5 h-2.5 bg-white/75 rounded-full" />
          <span className="text-[8px] font-mono uppercase tracking-widest text-obsidian-950 font-bold">
            {pitchReport.pitchType.split(' ')[0]}
          </span>
        </div>
        <div className="w-6 h-0.5 bg-white/80" />
      </div>

      {/* Venue Overlay Chip */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-obsidian-950/80 backdrop-blur-md border border-white/10 text-[10px] font-medium text-slate-200">
        <span className="w-1.5 h-1.5 rounded-full bg-volt-400 animate-pulse" />
        {pitchReport.stadium.shortName} · {pitchReport.pitchType} · {pitchReport.timeOfDay}
      </div>

      {/* Hint badge */}
      {onDropSwap && (
        <div className="absolute top-3 right-3 z-20 hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-obsidian-950/80 backdrop-blur-md border border-white/10 text-[10px] text-slate-300">
          <ArrowLeftRight className="w-3 h-3 text-volt-400" />
          Drag bench player onto any spot to swap
        </div>
      )}

      {/* Dew shimmer if high dew */}
      {pitchReport.dewFactor === 'High' && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-sky-400/10 via-transparent to-sky-300/10" />
      )}

      {/* Player Tokens */}
      {result.xi.map((entry, index) => {
        const pos = posMap.get(entry.player.id) ?? { x: 50, y: 50, zone: 'Field' };
        const isCap =
          season === '2027' ? entry.player.isCaptain2027 : entry.player.isCaptain2026;
        const isOver = dragOverId === entry.player.id;

        return (
          <motion.button
            key={entry.player.id}
            type="button"
            layout
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: isOver ? 1.15 : 1, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 280,
              damping: 22,
              delay: index * 0.04,
            }}
            onClick={() => onSelectPlayer(entry.player)}
            draggable={Boolean(onDropSwap)}
            onDragStart={(e) => {
              if ('dataTransfer' in e) {
                (e as unknown as React.DragEvent).dataTransfer.setData(
                  'text/plain',
                  entry.player.id
                );
              }
            }}
            onDragOver={(e) => {
              if (!onDropSwap) return;
              e.preventDefault();
              setDragOverId(entry.player.id);
            }}
            onDragLeave={() => setDragOverId(null)}
            onDrop={(e) => {
              if (!onDropSwap) return;
              e.preventDefault();
              setDragOverId(null);
              const incomingId = e.dataTransfer.getData('text/plain');
              if (incomingId && incomingId !== entry.player.id) {
                onDropSwap(entry.player.id, incomingId);
              }
            }}
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center group focus:outline-none"
          >
            {/* Token Circle */}
            <div
              className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-mono font-extrabold text-xs text-white border-2 transition-transform duration-200 group-hover:scale-110 shadow-xl ${
                isOver ? 'ring-4 ring-volt-400/70' : ''
              }`}
              style={{
                background: `linear-gradient(145deg, ${team.primaryColor}, ${team.secondaryColor})`,
                borderColor: isCap ? '#f5b942' : team.accentColor,
              }}
            >
              <span>{entry.ratings.overall}</span>

              {/* Batting order tiny chip */}
              <span className="absolute -bottom-1 -left-1 w-4 h-4 rounded-full bg-obsidian-950 border border-white/25 text-[9px] font-bold flex items-center justify-center text-slate-200">
                {entry.battingOrder}
              </span>

              {/* Captain / WK / OS badges */}
              {isCap && (
                <span className="absolute -top-2 -right-1.5 w-4 h-4 rounded-full bg-gold-500 text-obsidian-950 flex items-center justify-center shadow">
                  <Crown className="w-2.5 h-2.5" />
                </span>
              )}
              {!isCap && entry.player.isKeeper && (
                <span className="absolute -top-2 -right-1.5 w-4 h-4 rounded-full bg-sky-400 text-obsidian-950 flex items-center justify-center shadow">
                  <Shield className="w-2.5 h-2.5" />
                </span>
              )}
              {entry.player.isOverseas && (
                <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-royal-500 text-white flex items-center justify-center shadow">
                  <Globe className="w-2.5 h-2.5" />
                </span>
              )}
            </div>

            {/* Name Pill */}
            <div className="mt-1 px-2 py-0.5 rounded-md bg-obsidian-950/90 border border-white/15 backdrop-blur-sm whitespace-nowrap shadow-md group-hover:border-volt-400/60 transition-colors">
              <div className="text-[10px] sm:text-[11px] font-semibold text-white leading-tight">
                {entry.player.shortName}
              </div>
            </div>
          </motion.button>
        );
      })}

      {/* Legend Bar */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-3 py-1 rounded-full bg-obsidian-950/85 backdrop-blur-md border border-white/10 text-[9px] sm:text-[10px] text-slate-300 whitespace-nowrap">
        <span className="flex items-center gap-1">
          <Crown className="w-3 h-3 text-gold-400" /> Captain
        </span>
        <span className="flex items-center gap-1">
          <Shield className="w-3 h-3 text-sky-400" /> Keeper
        </span>
        <span className="flex items-center gap-1">
          <Globe className="w-3 h-3 text-royal-400" /> Overseas ({result.overseasCount}/4)
        </span>
      </div>
    </div>
  );
};
