import React, { useMemo, useState } from 'react';
import {
  MapPin,
  CloudRain,
  Wind,
  Thermometer,
  Droplets,
  Sparkles,
  CheckCircle2,
  Compass,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { PitchType, TimeOfDay } from '../types';
import { STADIUMS, STADIUM_MAP } from '../data/stadiums';
import { TEAMS } from '../data/teams';
import { analyzePitch } from '../engine/pitchEngine';
import { PitchStripVisual } from '../components/PitchStripVisual';
import { CircularRating } from '../components/CircularRating';
import { TeamLogo } from '../components/TeamLogo';

const ALL_PITCH_TYPES: PitchType[] = [
  'Turning',
  'Dry',
  'Slow',
  'Balanced',
  'Flat Batting',
  'Bouncy',
  'Green',
];

export const PitchAnalysisPage: React.FC = () => {
  const [stadiumId, setStadiumId] = useState('chepauk');
  const stadium = STADIUM_MAP[stadiumId] ?? STADIUMS[0];

  const [pitchType, setPitchType] = useState<PitchType>(stadium.defaultPitch);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('Night');
  const [humidity, setHumidity] = useState(stadium.weatherBaseline.humidityPct);
  const [dewOverride, setDewOverride] = useState<'Auto' | 'High' | 'Moderate' | 'Low'>('Auto');

  const handleSelectStadium = (id: string) => {
    setStadiumId(id);
    const st = STADIUM_MAP[id];
    setPitchType(st.defaultPitch);
    setHumidity(st.weatherBaseline.humidityPct);
    setDewOverride('Auto');
  };

  const report = useMemo(
    () => analyzePitch(stadium, pitchType, timeOfDay, humidity, dewOverride),
    [stadium, pitchType, timeOfDay, humidity, dewOverride]
  );

  const venueComparisonData = useMemo(
    () =>
      STADIUMS.slice(0, 10).map((s) => ({
        name: s.shortName,
        pace: s.avgWicketsPace,
        spin: s.avgWicketsSpin,
        avg1st: s.avgFirstInnings,
        isActive: s.id === stadiumId,
      })),
    [stadiumId]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="badge-ai mb-2">AI Pitch Analysis Engine</span>
          <h1 className="font-display text-3xl font-bold text-white">
            Stadium & Pitch Intelligence
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Simulate surface type, soil behavior, day/night transitions, and dew factor across all 12 IPL venues.
          </p>
        </div>
        <span className={stadium.dataStatus === 'verified' ? 'badge-verified' : 'badge-estimated'}>
          {stadium.dataStatus === 'verified'
            ? `Verified Venue · ${stadium.matchesHosted} matches`
            : `Limited Sample · ${stadium.matchesHosted} matches`}
        </span>
      </div>

      {/* Stadium Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {STADIUMS.map((st) => {
          const active = st.id === stadiumId;
          return (
            <button
              key={st.id}
              onClick={() => handleSelectStadium(st.id)}
              className={`p-3 rounded-xl border text-left transition-all duration-200 ${
                active
                  ? 'bg-volt-500/15 border-volt-400/60 shadow-glow-green'
                  : 'bg-obsidian-850/70 border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <TeamLogo teamId={st.homeTeamId} size="xs" />
                <span className="text-[10px] font-mono text-slate-400">{st.avgFirstInnings}</span>
              </div>
              <div className="text-xs font-bold text-white truncate">{st.shortName}</div>
              <div className="text-[10px] text-slate-400 truncate">{st.city}</div>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Simulator Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Controls + Dynamic 22-Yard Pitch Visual */}
        <div className="xl:col-span-5 space-y-4">
          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-volt-400" />
                  {stadium.name}
                </h2>
                <p className="text-xs text-slate-400">
                  {stadium.city}, {stadium.state} · Home: {TEAMS[stadium.homeTeamId].name}
                </p>
              </div>
            </div>

            {/* Pitch Type Selector */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                Select Pitch Surface (Override Historical Default)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_PITCH_TYPES.map((pt) => (
                  <button
                    key={pt}
                    onClick={() => setPitchType(pt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      pitchType === pt
                        ? 'bg-royal-500/25 border-royal-400 text-white'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]'
                    }`}
                  >
                    {pt}
                    {pt === stadium.defaultPitch && (
                      <span className="ml-1 text-[9px] text-volt-400">★</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Time of Day & Dew Override */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Match Timing
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {(['Day', 'Day-Night', 'Night'] as TimeOfDay[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTimeOfDay(t)}
                      className={`py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                        timeOfDay === t
                          ? 'bg-volt-500/20 border-volt-400 text-volt-300'
                          : 'bg-white/[0.04] border-white/10 text-slate-300'
                      }`}
                    >
                      {t === 'Day-Night' ? 'D/N' : t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Dew Override
                </label>
                <select
                  value={dewOverride}
                  onChange={(e) => setDewOverride(e.target.value as typeof dewOverride)}
                  className="w-full px-3 py-1.5 rounded-lg bg-obsidian-950 border border-white/15 text-xs text-white focus:outline-none focus:border-volt-400"
                >
                  <option value="Auto">Auto (Historical)</option>
                  <option value="High">High Dew</option>
                  <option value="Moderate">Moderate Dew</option>
                  <option value="Low">Low / Dry</option>
                </select>
              </div>
            </div>

            {/* Humidity Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-sky-400" /> Humidity Conditions
                </span>
                <span className="font-mono font-bold text-white">{humidity}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={95}
                value={humidity}
                onChange={(e) => setHumidity(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            {/* Baseline Weather Row */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
              <div className="bg-obsidian-950/60 rounded-xl p-2">
                <Thermometer className="w-3.5 h-3.5 text-orange-400 mx-auto mb-0.5" />
                <div className="stat-num text-xs font-bold text-white">
                  {stadium.weatherBaseline.tempC}°C
                </div>
                <div className="text-[10px] text-slate-400">Avg Temp</div>
              </div>
              <div className="bg-obsidian-950/60 rounded-xl p-2">
                <Wind className="w-3.5 h-3.5 text-sky-400 mx-auto mb-0.5" />
                <div className="stat-num text-xs font-bold text-white">
                  {stadium.weatherBaseline.windKmh} km/h
                </div>
                <div className="text-[10px] text-slate-400">Wind</div>
              </div>
              <div className="bg-obsidian-950/60 rounded-xl p-2">
                <CloudRain className="w-3.5 h-3.5 text-royal-400 mx-auto mb-0.5" />
                <div className="text-[11px] font-bold text-white truncate">
                  {stadium.weatherBaseline.condition.split(' ')[0]}
                </div>
                <div className="text-[10px] text-slate-400">Sky Baseline</div>
              </div>
            </div>
          </div>

          <PitchStripVisual report={report} />
        </div>

        {/* Right: AI Pitch Report Output */}
        <div className="xl:col-span-7 space-y-4">
          <div className="glass-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-royal-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Pitch Report · {stadium.shortName}
                </div>
                <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                  {report.expectedAssistance} Favored · {report.battingDifficulty} Batting
                </h3>
              </div>
              <div className="px-3 py-2 rounded-xl bg-obsidian-950/80 border border-white/10 text-right">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Recommended Toss
                </div>
                <div className="text-sm font-bold text-volt-400 flex items-center gap-1 justify-end">
                  <Compass className="w-4 h-4" />
                  {report.recommendedToss}
                </div>
              </div>
            </div>

            {/* 4 Key Index Rings */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
              <CircularRating value={report.battingScore} label="Batting Friendly" size={82} />
              <CircularRating value={report.spinAssistScore} label="Spin Assistance" size={82} color="#a78bfa" />
              <CircularRating value={report.paceAssistScore} label="Pace Assistance" size={82} color="#38bdf8" />
              <CircularRating value={report.bounceScore} label="Bounce & Carry" size={82} color="#f5b942" />
            </div>

            {/* Suggested XI Composition */}
            <div className="bg-obsidian-950/65 rounded-2xl border border-white/10 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
                AI Suggested Playing XI Split
              </div>
              <div className="grid grid-cols-4 gap-3 text-center">
                {[
                  ['Batters / WK', report.suggestedSplit.batters, 'text-volt-400'],
                  ['All-Rounders', report.suggestedSplit.allRounders, 'text-gold-400'],
                  ['Pacers', report.suggestedSplit.pacers, 'text-sky-400'],
                  ['Spinners', report.suggestedSplit.spinners, 'text-royal-400'],
                ].map(([label, val, col]) => (
                  <div key={String(label)} className="rounded-xl bg-white/[0.04] p-2.5 border border-white/5">
                    <div className={`stat-num text-2xl font-bold ${col}`}>{val}</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Characteristics & Selection Suggestions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-panel p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                  Expected Pitch Characteristics
                </h4>
                <ul className="space-y-2">
                  {report.characteristics.map((c) => (
                    <li key={c} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-royal-400 mt-1.5 shrink-0" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-panel p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-volt-400">
                  Team Selection Strategy
                </h4>
                <ul className="space-y-2">
                  {report.selectionAdvice.map((a) => (
                    <li key={a} className="text-xs text-slate-200 flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-volt-400 mt-0.5 shrink-0" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Stadium Dimensions & Historical Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                ['Square Bounds', stadium.boundarySquare],
                ['Straight Bounds', stadium.boundaryStraight],
                ['Chase / Bat 1st', `${stadium.chaseWinPct}% / ${stadium.batFirstWinPct}%`],
                ['Highest Total', stadium.highestTotal],
              ].map(([k, v]) => (
                <div key={k} className="bg-obsidian-950/60 border border-white/5 rounded-xl p-2.5">
                  <div className="text-[10px] text-slate-400 uppercase">{k}</div>
                  <div className="stat-num text-xs font-bold text-white mt-0.5">{v}</div>
                </div>
              ))}
            </div>

            {/* Transparent Explanation */}
            <div className="text-[11px] text-slate-400 bg-white/[0.03] border border-white/10 rounded-xl p-3 flex items-start gap-2">
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-200">Data Behind Prediction:</span>{' '}
                {report.dataExplanation} Source: {stadium.source} (Updated {stadium.lastUpdated}).
              </div>
            </div>
          </div>

          {/* Pace vs Spin Wickets Comparison Chart */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-display text-sm font-bold text-white">
                Average Wickets Per Match: Pace vs Spin Across IPL Venues
              </h4>
              <span className="text-[10px] font-mono text-slate-400">Historical Averages</span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={venueComparisonData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070c18',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="pace" name="Pace Wkts" radius={[4, 4, 0, 0]}>
                    {venueComparisonData.map((entry, idx) => (
                      <Cell
                        key={`p-${idx}`}
                        fill={entry.isActive ? '#00e676' : '#38bdf8'}
                        opacity={entry.isActive ? 1 : 0.7}
                      />
                    ))}
                  </Bar>
                  <Bar dataKey="spin" name="Spin Wkts" radius={[4, 4, 0, 0]}>
                    {venueComparisonData.map((entry, idx) => (
                      <Cell
                        key={`s-${idx}`}
                        fill={entry.isActive ? '#f5b942' : '#8b5cf6'}
                        opacity={entry.isActive ? 1 : 0.7}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
