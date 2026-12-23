import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Globe,
  Shield,
  Crown,
  Info,
  History,
} from 'lucide-react';
import { Player, PlayerRatings, SeasonId } from '../types';
import { TEAMS } from '../data/teams';
import { getPlayerTeam } from '../data/players';
import { CircularRating } from './CircularRating';
import { PlayerAvatar } from './PlayerAvatar';
import { TeamLogo } from './TeamLogo';

interface PlayerModalProps {
  player: Player | null;
  ratings: PlayerRatings | null;
  season: SeasonId;
  onClose: () => void;
}

export const PlayerModal: React.FC<PlayerModalProps> = ({
  player,
  ratings,
  season,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {player && ratings && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto glass-card border-white/15 p-0"
          >
            {(() => {
              const teamId = getPlayerTeam(player, season);
              const team = TEAMS[teamId];
              const isCap =
                season === '2027' ? player.isCaptain2027 : player.isCaptain2026;

              return (
                <>
                  {/* Hero Header */}
                  <div
                    className="relative p-6 border-b border-white/10"
                    style={{
                      background: `linear-gradient(120deg, ${team.primaryColor}38 0%, #0b1222 55%, #070c18 100%)`,
                    }}
                  >
                    <button
                      onClick={onClose}
                      className="absolute top-4 right-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                      aria-label="Close"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                      <PlayerAvatar player={player} season={season} size="xl" />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <TeamLogo teamId={teamId} size="xs" />
                          <span className="text-xs font-semibold text-slate-300">
                            {team.name}
                          </span>
                          <span className={player.dataStatus === 'verified' ? 'badge-verified' : 'badge-estimated'}>
                            {player.dataStatus === 'verified' ? 'Verified Stats' : 'Snapshot Est.'}
                          </span>
                          {player.isOverseas && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-royal-500/20 text-royal-300 border border-royal-500/30">
                              <Globe className="w-2.5 h-2.5" /> Overseas ({player.country})
                            </span>
                          )}
                          {isCap && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gold-500/20 text-gold-400 border border-gold-500/30">
                              <Crown className="w-2.5 h-2.5" /> Captain
                            </span>
                          )}
                          {player.isKeeper && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                              <Shield className="w-2.5 h-2.5" /> Wicketkeeper
                            </span>
                          )}
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                          {player.name}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 mt-1">
                          {player.primaryRole} · {player.subRole} · {player.battingStyle} ·{' '}
                          {player.bowlingStyle}
                        </p>
                        {player.availabilityNote && (
                          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-gold-400 bg-gold-500/10 border border-gold-500/25 px-2.5 py-1 rounded-lg">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {player.availability}: {player.availabilityNote}
                          </div>
                        )}
                      </div>

                      {/* Headline Overall Rating */}
                      <div className="shrink-0 flex sm:flex-col items-center gap-2 bg-obsidian-950/65 p-3 rounded-2xl border border-white/10">
                        <CircularRating value={ratings.overall} size={86} strokeWidth={7} />
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-volt-400">
                          Overall Rating
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-6">
                    {/* All 9 Ratings Grid */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-royal-400" />
                          AI Rating Breakdown (0–100)
                        </h3>
                        <span className="badge-ai">AI Model Ratings</span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-8 gap-3 glass-panel p-4">
                        <CircularRating value={ratings.currentForm} label="Form" size={64} strokeWidth={5} />
                        <CircularRating value={ratings.pitchSuitability} label="Pitch Fit" size={64} strokeWidth={5} />
                        <CircularRating value={ratings.stadiumPerformance} label="Stadium" size={64} strokeWidth={5} />
                        <CircularRating value={ratings.oppositionMatchup} label="Matchup" size={64} strokeWidth={5} />
                        <CircularRating value={ratings.homeAway} label="Home/Away" size={64} strokeWidth={5} />
                        <CircularRating value={ratings.batting} label="Batting" size={64} strokeWidth={5} />
                        <CircularRating value={ratings.bowling} label="Bowling" size={64} strokeWidth={5} />
                        <CircularRating value={ratings.fielding} label="Fielding" size={64} strokeWidth={5} />
                      </div>
                    </div>

                    {/* Strengths & Matchup Insights */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="glass-panel p-4 space-y-2.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-volt-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Key Strengths
                        </h4>
                        <ul className="space-y-1.5">
                          {ratings.strengths.map((s) => (
                            <li key={s} className="text-sm text-slate-200 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-volt-400 mt-1.5 shrink-0" />
                              {s}
                            </li>
                          ))}
                        </ul>
                        <p className="text-xs text-slate-400 pt-1 border-t border-white/5">
                          {player.matchupNotes}
                        </p>
                      </div>

                      <div className="glass-panel p-4 space-y-2.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-gold-400 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4" /> Tactical Considerations
                        </h4>
                        {ratings.concerns.length > 0 ? (
                          <ul className="space-y-1.5">
                            {ratings.concerns.map((c) => (
                              <li key={c} className="text-sm text-slate-200 flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 mt-1.5 shrink-0" />
                                {c}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-300">
                            No major tactical drawbacks in the selected match conditions.
                          </p>
                        )}
                        <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 mr-1">
                            Preferred Pitches:
                          </span>
                          {player.preferredPitch.map((pp) => (
                            <span
                              key={pp}
                              className="px-2 py-0.5 rounded-md bg-white/[0.06] text-[11px] text-slate-200"
                            >
                              {pp}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Batting & Bowling Career Stats */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="glass-panel p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                            Batting Statistics
                          </h4>
                          <span className="badge-estimated text-[9px]">Phase Splits Est.</span>
                        </div>
                        <div className="grid grid-cols-4 gap-3 text-center mb-4">
                          {[
                            ['MAT', player.batting.matches],
                            ['RUNS', player.batting.runs.toLocaleString()],
                            ['AVG', player.batting.average.toFixed(1)],
                            ['SR', player.batting.strikeRate.toFixed(1)],
                            ['HS', player.batting.highestScore],
                            ['100s', player.batting.centuries],
                            ['50s', player.batting.fifties],
                            ['BND %', `${player.batting.phases.boundaryPct}%`],
                          ].map(([k, v]) => (
                            <div key={String(k)} className="bg-obsidian-950/60 rounded-xl p-2 border border-white/5">
                              <div className="text-[10px] text-slate-400">{k}</div>
                              <div className="stat-num text-sm font-bold text-white mt-0.5">{v}</div>
                            </div>
                          ))}
                        </div>
                        {/* Phase Strike Rates */}
                        <div className="space-y-2">
                          {[
                            ['Powerplay SR', player.batting.phases.powerplaySR, '#38bdf8'],
                            ['Middle Overs SR', player.batting.phases.middleSR, '#a78bfa'],
                            ['Death Overs SR', player.batting.phases.deathSR, '#00e676'],
                          ].map(([label, val, col]) => (
                            <div key={String(label)} className="flex items-center gap-3 text-xs">
                              <span className="w-28 text-slate-400">{label}</span>
                              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.min(100, (Number(val) / 220) * 100)}%`,
                                    backgroundColor: String(col),
                                  }}
                                />
                              </div>
                              <span className="stat-num w-10 text-right font-semibold text-white">
                                {val}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="glass-panel p-4 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                              {player.bowling ? 'Bowling & Fielding Stats' : 'Fielding Contribution'}
                            </h4>
                            <span className="badge-estimated text-[9px]">Field/Splits Est.</span>
                          </div>
                          {player.bowling ? (
                            <>
                              <div className="grid grid-cols-4 gap-3 text-center mb-4">
                                {[
                                  ['WKTS', player.bowling.wickets],
                                  ['ECON', player.bowling.economy.toFixed(2)],
                                  ['AVG', player.bowling.average.toFixed(1)],
                                  ['BEST', player.bowling.bestFigures],
                                  ['DOT %', `${player.bowling.phases.dotBallPct}%`],
                                  ['PP ECN', player.bowling.phases.powerplayEcon],
                                  ['MID WKT', player.bowling.phases.middleWkts],
                                  ['DTH WKT', player.bowling.phases.deathWkts],
                                ].map(([k, v]) => (
                                  <div key={String(k)} className="bg-obsidian-950/60 rounded-xl p-2 border border-white/5">
                                    <div className="text-[10px] text-slate-400">{k}</div>
                                    <div className="stat-num text-sm font-bold text-white mt-0.5">{v}</div>
                                  </div>
                                ))}
                              </div>
                            </>
                          ) : (
                            <p className="text-xs text-slate-400 mb-4">
                              Specialist batter / wicketkeeper — does not bowl regularly in IPL matches.
                            </p>
                          )}
                          <div className="grid grid-cols-3 gap-3 text-center">
                            <div className="bg-obsidian-950/60 rounded-xl p-2 border border-white/5">
                              <div className="text-[10px] text-slate-400">Catches</div>
                              <div className="stat-num text-sm font-bold text-white">{player.fielding.catches}</div>
                            </div>
                            <div className="bg-obsidian-950/60 rounded-xl p-2 border border-white/5">
                              <div className="text-[10px] text-slate-400">Run-Outs</div>
                              <div className="stat-num text-sm font-bold text-white">{player.fielding.runOuts}</div>
                            </div>
                            <div className="bg-obsidian-950/60 rounded-xl p-2 border border-white/5">
                              <div className="text-[10px] text-slate-400">Stumpings</div>
                              <div className="stat-num text-sm font-bold text-white">{player.fielding.stumpings}</div>
                            </div>
                          </div>
                        </div>

                        {/* Auction & Trade History */}
                        <div className="mt-4 pt-3 border-t border-white/10">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                            <History className="w-3.5 h-3.5 text-gold-400" />
                            Recent IPL Status / Trade History
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {player.history.map((h, i) => (
                              <span
                                key={`${h.season}-${i}`}
                                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-slate-200"
                              >
                                <span className="font-mono text-volt-400">{h.season}</span>
                                <span className="font-semibold">{h.team}</span>
                                <span className="text-slate-400">· {h.type} ({h.price})</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Provenance Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-2 border-t border-white/10">
                      <span className="inline-flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-royal-400" />
                        Source: {player.source} · Phase splits & 0–100 ratings are transparently labeled estimates.
                      </span>
                      <span className="font-mono">Last updated: {player.lastUpdated}</span>
                    </div>
                  </div>
                </>
              );
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
