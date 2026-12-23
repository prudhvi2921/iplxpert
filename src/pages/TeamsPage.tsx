import React, { useMemo, useState } from 'react';
import { Trophy, MapPin, User, Crown, Shield, Globe } from 'lucide-react';
import { MatchContext, Player, SeasonId, TeamId } from '../types';
import { TEAM_LIST, TEAMS } from '../data/teams';
import { STADIUM_MAP } from '../data/stadiums';
import { getAllSquadPlayersForDb } from '../data/players';
import { TeamLogo } from '../components/TeamLogo';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { CircularRating } from '../components/CircularRating';
import { analyzePitch } from '../engine/pitchEngine';
import { calculatePlayerRatings } from '../engine/ratingEngine';

interface TeamsPageProps {
  season: SeasonId;
  onSelectPlayer: (player: Player) => void;
  onLaunchTeamPredictor: (teamId: TeamId) => void;
}

export const TeamsPage: React.FC<TeamsPageProps> = ({
  season,
  onSelectPlayer,
  onLaunchTeamPredictor,
}) => {
  const [selectedTeamId, setSelectedTeamId] = useState<TeamId>('RCB');
  const team = TEAMS[selectedTeamId];
  const stadium = STADIUM_MAP[team.homeStadiumId];

  const squadWithRatings = useMemo(() => {
    const pitchReport = analyzePitch(stadium, stadium.defaultPitch, 'Night');
    const context: MatchContext = {
      season,
      matchLabel: 'Squad View',
      team1Id: selectedTeamId,
      team2Id: selectedTeamId === 'RCB' ? 'GT' : 'RCB',
      stadiumId: stadium.id,
      homeTeamId: selectedTeamId,
      pitchType: stadium.defaultPitch,
      matchFormat: 'T20 (IPL)' as const,
      timeOfDay: 'Night' as const,
    };
    return getAllSquadPlayersForDb(selectedTeamId, season)
      .map((player) => ({
        player,
        ratings: calculatePlayerRatings(player, context, pitchReport),
      }))
      .sort((a, b) => b.ratings.overall - a.ratings.overall);
  }, [selectedTeamId, season, stadium]);

  return (
    <div className="space-y-6">
      <div>
        <span className="badge-ai mb-2">All 10 IPL Franchises</span>
        <h1 className="font-display text-3xl font-bold text-white">
          Teams & Home Stadium Database
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Explore franchise strengths, home/away trends, captains, and full {season} squads.
        </p>
      </div>

      {/* Team Crest Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
        {TEAM_LIST.map((t) => {
          const active = t.id === selectedTeamId;
          return (
            <button
              key={t.id}
              onClick={() => setSelectedTeamId(t.id)}
              className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all duration-200 ${
                active
                  ? 'bg-obsidian-800 border-white/35 scale-[1.03]'
                  : 'bg-obsidian-900/60 border-white/[0.07] hover:border-white/20'
              }`}
              style={{
                boxShadow: active ? `0 0 24px ${t.primaryColor}45` : undefined,
              }}
            >
              <TeamLogo teamId={t.id} size="md" showGlow={active} />
              <span className="font-display font-bold text-xs text-white">{t.id}</span>
            </button>
          );
        })}
      </div>

      {/* Active Franchise Hero Card */}
      <div
        className="glass-card p-6 border-white/15"
        style={{
          background: `linear-gradient(125deg, ${team.primaryColor}30 0%, rgba(11,18,34,0.92) 55%, rgba(4,7,15,0.95) 100%)`,
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <TeamLogo teamId={team.id} size="xl" showGlow />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="badge-verified">2026 Rank #{team.ipl2026Rank}</span>
                {team.titles.length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gold-500/20 text-gold-400 border border-gold-500/30">
                    <Trophy className="w-3 h-3" /> {team.titles.length} Title
                    {team.titles.length > 1 ? 's' : ''} ({team.titles.join(', ')})
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {team.name}
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">{team.summary}</p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-gold-400" />
                  Captain ({season}):{' '}
                  <strong className="text-white">
                    {season === '2027' ? team.captain2027 : team.captain2026}
                  </strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-sky-400" />
                  Head Coach: <strong className="text-white">{team.coach}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-volt-400" />
                  Home: <strong className="text-white">{stadium.name}</strong>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onLaunchTeamPredictor(team.id)}
            className="btn-primary shrink-0"
          >
            Generate Best {team.id} XI
          </button>
        </div>

        {/* Strength Meters & Home/Away */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 mt-6 pt-5 border-t border-white/10">
          <div className="flex flex-col items-center">
            <CircularRating value={team.battingStrength} label="Batting" size={68} strokeWidth={5} />
          </div>
          <div className="flex flex-col items-center">
            <CircularRating value={team.bowlingStrength} label="Bowling" size={68} strokeWidth={5} />
          </div>
          <div className="flex flex-col items-center">
            <CircularRating value={team.paceStrength} label="Pace Core" size={68} strokeWidth={5} color="#38bdf8" />
          </div>
          <div className="flex flex-col items-center">
            <CircularRating value={team.spinStrength} label="Spin Core" size={68} strokeWidth={5} color="#a78bfa" />
          </div>
          <div className="flex flex-col items-center">
            <CircularRating value={team.balanceScore} label="Balance" size={68} strokeWidth={5} color="#f5b942" />
          </div>
          <div className="flex flex-col items-center">
            <CircularRating value={team.homeWinPct} label="Home Win%" size={68} strokeWidth={5} color="#00e676" />
          </div>
          <div className="flex flex-col items-center">
            <CircularRating value={team.awayWinPct} label="Away Win%" size={68} strokeWidth={5} color="#60a5fa" />
          </div>
        </div>
      </div>

      {/* Squad Roster */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">
            {team.shortName} {season} Squad ({squadWithRatings.length} Players Tracked)
          </h3>
          <span className="text-xs text-slate-400">
            Click any player to inspect all 9 AI ratings & stats
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {squadWithRatings.map(({ player, ratings }) => {
            const isCap =
              season === '2027' ? player.isCaptain2027 : player.isCaptain2026;
            return (
              <button
                key={player.id}
                onClick={() => onSelectPlayer(player)}
                className="glass-card-hover p-4 text-left flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlayerAvatar player={player} season={season} size="md" />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-white truncate flex items-center gap-1">
                        {player.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {player.primaryRole} · {player.subRole}
                      </div>
                    </div>
                  </div>
                  <div className="stat-num text-lg font-bold text-volt-400">
                    {ratings.overall}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {isCap && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-gold-500/20 text-gold-400">
                      <Crown className="w-2.5 h-2.5" /> C
                    </span>
                  )}
                  {player.isKeeper && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-300">
                      <Shield className="w-2.5 h-2.5" /> WK
                    </span>
                  )}
                  {player.isOverseas && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-royal-500/20 text-royal-300">
                      <Globe className="w-2.5 h-2.5" /> {player.countryCode}
                    </span>
                  )}
                  <span className={player.dataStatus === 'verified' ? 'badge-verified' : 'badge-estimated'}>
                    {player.dataStatus === 'verified' ? 'Verified' : 'Est.'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center text-[11px]">
                  <div>
                    <div className="text-slate-400 text-[9px] uppercase">Runs</div>
                    <div className="stat-num font-bold text-white">{player.batting.runs}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[9px] uppercase">SR</div>
                    <div className="stat-num font-bold text-white">{player.batting.strikeRate.toFixed(0)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[9px] uppercase">
                      {player.bowling ? 'Wkts' : 'Form'}
                    </div>
                    <div className="stat-num font-bold text-volt-400">
                      {player.bowling ? player.bowling.wickets : ratings.currentForm}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
