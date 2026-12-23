import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Trophy,
  Flame,
  ShieldCheck,
  Database,
  MapPin,
  Users,
  Zap,
} from 'lucide-react';
import { AppTab, MatchContext, Player, SeasonId, TeamId } from '../types';
import { TEAM_LIST, TEAMS } from '../data/teams';
import { PLAYERS, getPlayerTeam } from '../data/players';
import { STADIUMS, STADIUM_MAP } from '../data/stadiums';
import { analyzePitch } from '../engine/pitchEngine';
import { calculatePlayerRatings } from '../engine/ratingEngine';
import { StadiumHeroBackdrop } from '../components/StadiumHeroBackdrop';
import { TeamLogo } from '../components/TeamLogo';
import { CircularRating } from '../components/CircularRating';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { PlayerAvatar } from '../components/PlayerAvatar';

interface DashboardPageProps {
  season: SeasonId;
  onNavigate: (tab: AppTab) => void;
  onLaunchFixture: (team1: TeamId, team2: TeamId, stadiumId: string, label: string) => void;
  onSelectPlayer: (player: Player) => void;
}

const FEATURED_FIXTURES: Array<{
  team1: TeamId;
  team2: TeamId;
  stadiumId: string;
  label: string;
  tag: string;
}> = [
  {
    team1: 'RCB',
    team2: 'GT',
    stadiumId: 'chinnaswamy',
    label: 'IPL 2026 Final Rematch',
    tag: 'High-Scoring Classic',
  },
  {
    team1: 'CSK',
    team2: 'MI',
    stadiumId: 'chepauk',
    label: 'IPL El Clásico',
    tag: 'Spin vs Express Pace',
  },
  {
    team1: 'KKR',
    team2: 'PBKS',
    stadiumId: 'eden',
    label: 'Power-Hitters Showdown',
    tag: 'New Trades Spotlight',
  },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  season,
  onNavigate,
  onLaunchFixture,
  onSelectPlayer,
}) => {
  const topPlayers = useMemo(() => {
    const defaultCtx: MatchContext = {
      season,
      matchLabel: 'Baseline Rating',
      team1Id: 'RCB',
      team2Id: 'GT',
      stadiumId: 'ahmedabad',
      homeTeamId: 'neutral',
      pitchType: 'Balanced',
      matchFormat: 'T20 (IPL)',
      timeOfDay: 'Night',
    };
    const report = analyzePitch(STADIUM_MAP.ahmedabad, 'Balanced', 'Night');
    return [...PLAYERS]
      .filter((p) => p.availability === 'Available')
      .map((p) => ({
        player: p,
        ratings: calculatePlayerRatings(p, defaultCtx, report),
      }))
      .sort((a, b) => b.ratings.overall - a.ratings.overall)
      .slice(0, 6);
  }, [season]);

  const sortedTeams = useMemo(
    () => [...TEAM_LIST].sort((a, b) => a.ipl2026Rank - b.ipl2026Rank),
    []
  );

  return (
    <div className="space-y-8">
      {/* Quick-Launch Featured Fixtures */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-gold-400" />
              Featured Match Simulators
            </h2>
            <p className="text-xs text-slate-400">
              One-click AI Playing XI predictions with stadium-specific pitch reports
            </p>
          </div>
          <button
            onClick={() => onNavigate('predictor')}
            className="text-xs font-semibold text-volt-400 hover:text-volt-300 flex items-center gap-1"
          >
            Custom Match <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURED_FIXTURES.map((fx, i) => {
            const t1 = TEAMS[fx.team1];
            const t2 = TEAMS[fx.team2];
            const st = STADIUM_MAP[fx.stadiumId];
            return (
              <motion.button
                key={fx.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * i }}
                onClick={() => onLaunchFixture(fx.team1, fx.team2, fx.stadiumId, fx.label)}
                className="glass-card-hover p-5 text-left group flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="badge-ai">{fx.tag}</span>
                  <span className="text-[10px] font-mono text-slate-400">{st.shortName}</span>
                </div>

                <div className="flex items-center justify-between gap-3 py-1">
                  <div className="flex items-center gap-2.5">
                    <TeamLogo teamId={fx.team1} size="md" showGlow />
                    <div>
                      <div className="font-display font-bold text-white text-base">{t1.id}</div>
                      <div className="text-[10px] text-slate-400">{t1.city}</div>
                    </div>
                  </div>
                  <span className="font-display text-xs font-bold text-slate-500 px-2 py-0.5 rounded-full bg-white/5">
                    VS
                  </span>
                  <div className="flex items-center gap-2.5 text-right">
                    <div>
                      <div className="font-display font-bold text-white text-base">{t2.id}</div>
                      <div className="text-[10px] text-slate-400">{t2.city}</div>
                    </div>
                    <TeamLogo teamId={fx.team2} size="md" showGlow />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="text-xs font-semibold text-slate-200">{fx.label}</span>
                  <span className="text-xs font-semibold text-volt-400 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Predict XI <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Top AI-Rated Players + IPL 2026 Awards Spotlight */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Highest-Rated Players
              </h2>
              <p className="text-xs text-slate-400">
                Composite 0–100 baseline ratings · Click any player for full 9-metric breakdown
              </p>
            </div>
            <button
              onClick={() => onNavigate('players')}
              className="text-xs font-semibold text-volt-400 hover:text-volt-300 flex items-center gap-1"
            >
              View All {PLAYERS.length} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {topPlayers.map(({ player, ratings }) => {
              const tId = getPlayerTeam(player, season);
              return (
                <button
                  key={player.id}
                  onClick={() => onSelectPlayer(player)}
                  className="glass-card-hover p-4 text-left flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar player={player} season={season} size="md" />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-white truncate">
                          {player.name}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <span className="font-semibold text-slate-200">{tId}</span>
                          <span>·</span>
                          <span>{player.subRole}</span>
                        </div>
                      </div>
                    </div>
                    <CircularRating value={ratings.overall} size={50} strokeWidth={4.5} showSubtext={false} />
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center pt-2 border-t border-white/10">
                    <div>
                      <div className="text-[9px] text-slate-400 uppercase">Form</div>
                      <div className="stat-num text-xs font-bold text-volt-400">{ratings.currentForm}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400 uppercase">Pitch Fit</div>
                      <div className="stat-num text-xs font-bold text-royal-400">{ratings.pitchSuitability}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-400 uppercase">Status</div>
                      <div className="text-[10px] font-semibold text-slate-200 mt-0.5">
                        {player.dataStatus === 'verified' ? 'Verified' : 'Est.'}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* IPL 2026 Awards & Dec 2026 Auction Pulse */}
        <section className="xl:col-span-4 space-y-4">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gold-400" />
            IPL 2026 & Auction Pulse
          </h2>
          <div className="glass-card p-5 space-y-3.5">
            {[
              {
                badge: 'Champions (2025 & 2026)',
                title: 'Royal Challengers Bengaluru',
                sub: 'Defeated GT by 5 wickets in IPL 2026 Final',
                team: 'RCB' as TeamId,
                accent: 'text-gold-400',
              },
              {
                badge: 'Orange Cap · IPL 2026',
                title: 'Vaibhav Sooryavanshi (RR)',
                sub: '776 runs · 16 matches · SR 237.31',
                team: 'RR' as TeamId,
                accent: 'text-orange-400',
              },
              {
                badge: 'Purple Cap · IPL 2026',
                title: 'Kagiso Rabada (GT)',
                sub: '29 wickets · 17 matches',
                team: 'GT' as TeamId,
                accent: 'text-royal-400',
              },
              {
                badge: 'Dec 2026 Goa Auction Record',
                title: 'Matheesha Pathirana (MI)',
                sub: '₹28.00 Cr — All-time highest IPL bid',
                team: 'MI' as TeamId,
                accent: 'text-volt-400',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 p-3 rounded-xl bg-obsidian-950/60 border border-white/5"
              >
                <TeamLogo teamId={item.team} size="sm" />
                <div className="min-w-0">
                  <div className={`text-[10px] font-semibold uppercase tracking-wider ${item.accent}`}>
                    {item.badge}
                  </div>
                  <div className="text-sm font-bold text-white truncate">{item.title}</div>
                  <div className="text-xs text-slate-400">{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* IPL 2026 Standings Snapshot */}
      <section className="glass-card p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              IPL 2026 Final League Standings
            </h2>
            <p className="text-xs text-slate-400">
              Verified snapshot powering home/away & recent-form franchise context
            </p>
          </div>
          <span className="badge-verified">Source: IPLT20.com · Wisden</span>
        </div>
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="text-slate-400 uppercase tracking-wider border-b border-white/10">
              <th className="py-2.5 px-3">Pos</th>
              <th className="py-2.5 px-3">Franchise</th>
              <th className="py-2.5 px-3">2026 Record</th>
              <th className="py-2.5 px-3">NRR</th>
              <th className="py-2.5 px-3">Home Win%</th>
              <th className="py-2.5 px-3">2027 Captain</th>
              <th className="py-2.5 px-3">Form</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {sortedTeams.map((t) => (
              <tr key={t.id} className="hover:bg-white/[0.04] transition-colors">
                <td className="py-2.5 px-3 font-mono font-bold text-slate-300">
                  #{t.ipl2026Rank}
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2.5">
                    <TeamLogo teamId={t.id} size="xs" />
                    <span className="font-semibold text-white">{t.name}</span>
                  </div>
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-200">{t.ipl2026Record}</td>
                <td
                  className={`py-2.5 px-3 font-mono font-semibold ${
                    t.ipl2026NRR.startsWith('+') ? 'text-volt-400' : 'text-rose-400'
                  }`}
                >
                  {t.ipl2026NRR}
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-200">{t.homeWinPct}%</td>
                <td className="py-2.5 px-3 text-slate-300">{t.captain2027}</td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-1">
                    {t.recentForm.map((f, idx) => (
                      <span
                        key={idx}
                        className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center ${
                          f === 'W'
                            ? 'bg-volt-500/20 text-volt-400'
                            : f === 'L'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-slate-500/20 text-slate-300'
                        }`}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

