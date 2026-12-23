import { useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, CircleDot, MapPin, SlidersHorizontal, Sparkles, Sun, Moon, Users } from 'lucide-react';
import { GeneratedXIResult, MatchContext, PitchType, Player, SeasonId, TeamId, TimeOfDay, WeightConfig } from '../types';
import { TEAM_LIST, TEAMS } from '../data/teams';
import { STADIUMS, STADIUM_MAP } from '../data/stadiums';
import { analyzePitch } from '../engine/pitchEngine';
import { DEFAULT_WEIGHTS } from '../engine/ratingEngine';
import { generateBestXI, summarizeXI } from '../engine/xiGenerator';
import { TeamLogo } from '../components/TeamLogo';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { CricketFieldXI } from '../components/CricketFieldXI';

const pitches: Array<{ type: PitchType; hint: string; color: string }> = [
  { type: 'Flat Batting', hint: 'Run scoring', color: '#cfad76' },
  { type: 'Green', hint: 'Seam movement', color: '#638c54' },
  { type: 'Dry', hint: 'Grip & wear', color: '#ad8558' },
  { type: 'Turning', hint: 'Spin assistance', color: '#aa754c' },
  { type: 'Balanced', hint: 'Even contest', color: '#ac986f' },
  { type: 'Slow', hint: 'Low bounce', color: '#8e7961' },
  { type: 'Bouncy', hint: 'Extra carry', color: '#ba895e' },
];
const weightLabels: Array<[keyof WeightConfig, string]> = [
  ['recentForm','Recent form'], ['stadiumPerf','Venue record'], ['pitchSuitability','Pitch fit'],
  ['overallIPL','IPL baseline'], ['oppositionMatchup','Matchups'], ['homeAway','Home advantage'], ['teamBalance','Role balance'],
];

export function Predictor({ season, initialTeam, fixture, onSelectPlayer }: { season: SeasonId; initialTeam: TeamId; fixture: {team2: TeamId; stadiumId: string; label: string} | null; onSelectPlayer: (p: Player) => void }) {
  const [team1, setTeam1] = useState<TeamId>(initialTeam);
  const [team2, setTeam2] = useState<TeamId>(fixture?.team2 ?? (initialTeam === 'RCB' ? 'GT' : 'RCB'));
  const [stadiumId, setStadiumId] = useState(fixture?.stadiumId ?? TEAMS[initialTeam].homeStadiumId);
  const [pitch, setPitch] = useState<PitchType>(STADIUM_MAP[stadiumId].defaultPitch);
  const [time, setTime] = useState<TimeOfDay>('Night');
  const [dew, setDew] = useState<'Auto' | 'High' | 'Moderate' | 'Low'>('Auto');
  const [home, setHome] = useState<TeamId | 'neutral'>(initialTeam);
  const [format, setFormat] = useState<MatchContext['matchFormat']>('T20 (IPL)');
  const [weights, setWeights] = useState<WeightConfig>(DEFAULT_WEIGHTS);
  const [resultTeam, setResultTeam] = useState<TeamId>(initialTeam);
  const [snapshot, setSnapshot] = useState<{ context: MatchContext; weights: WeightConfig } | null>(null);
  const [showWeights, setShowWeights] = useState(false);
  const [swapped, setSwapped] = useState<Partial<Record<TeamId, GeneratedXIResult>>>({});
  const [swapMessage, setSwapMessage] = useState('');
  const stadium = STADIUM_MAP[stadiumId];
  const report = useMemo(() => analyzePitch(stadium, pitch, time, undefined, dew), [stadium, pitch, time, dew]);
  const result = useMemo(() => {
    if (!snapshot) return null;
    const c = snapshot.context;
    const r = analyzePitch(STADIUM_MAP[c.stadiumId], c.pitchType, c.timeOfDay, c.humidityPct, c.dewOverride);
    return { report: r, xi: generateBestXI(c.team1Id, c, r, snapshot.weights), context: c };
  }, [snapshot]);
  const currentXI = useMemo(() => {
    if (!result || !snapshot) return null;
    return swapped[resultTeam] ?? (resultTeam === result.context.team1Id ? result.xi : generateBestXI(resultTeam, result.context, result.report, snapshot.weights));
  }, [result, snapshot, resultTeam, swapped]);
  const swap = (outgoingId: string, incomingId: string) => {
    if (!currentXI || !result) return;
    const outgoing = currentXI.xi.find(x => x.player.id === outgoingId);
    const incoming = currentXI.bench.find(x => x.player.id === incomingId);
    if (!outgoing || !incoming) return;
    if (currentXI.overseasCount - Number(outgoing.player.isOverseas) + Number(incoming.player.isOverseas) > 4) {
      setSwapMessage('This change would exceed the four-overseas-player limit.'); return;
    }
    const xi = currentXI.xi.map(x => x.player.id === outgoingId ? {...x, ...incoming, reason: 'Manually selected from the bench.'} : x);
    const bench = currentXI.bench.filter(x => x.player.id !== incomingId).concat({player: outgoing.player, ratings: outgoing.ratings});
    setSwapped(prev => ({...prev, [resultTeam]: summarizeXI(resultTeam, xi, bench, bench.slice(0,3).filter(x => !x.player.isOverseas || xi.filter(p => p.player.isOverseas).length < 4), result.report)}));
    setSwapMessage('Playing XI updated.');
  };
  const selectStadium = (id: string) => {
    const st = STADIUM_MAP[id]; setStadiumId(id); setPitch(st.defaultPitch);
    setHome(st.homeTeamId === team1 || st.homeTeamId === team2 ? st.homeTeamId : 'neutral');
  };
  const generate = () => {
    setSnapshot({ context: { season, matchLabel: fixture?.label ?? (team1 + ' vs ' + team2), team1Id: team1, team2Id: team2, stadiumId, homeTeamId: home, pitchType: pitch, matchFormat: format, timeOfDay: time, dewOverride: dew }, weights: {...weights} });
    setSwapped({}); setSwapMessage('');
    setResultTeam(team1);
    setTimeout(() => document.getElementById('xi-results')?.scrollIntoView({behavior: 'smooth'}), 100);
  };
  const teamCard = (number: number, id: TeamId, change: (id: TeamId) => void, other: TeamId) => <div className="team-choice" style={{borderTopColor: TEAMS[id].primaryColor}}>
    <div className="control-label">TEAM 0{number}</div>
    <div className="team-choice-info"><TeamLogo teamId={id} size="lg"/><div><strong>{TEAMS[id].name}</strong><span><MapPin size={13}/> {STADIUM_MAP[TEAMS[id].homeStadiumId].shortName}</span></div></div>
    <label className="select-wrap"><select aria-label={'Team ' + number} value={id} onChange={e => change(e.target.value as TeamId)}>{TEAM_LIST.filter(t => t.id !== other).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select><ChevronDown size={15}/></label>
  </div>;
  return <div className="workspace-page">
    <div className="section-kicker"><span/> PLAYING XI SIMULATOR</div>
    <div className="section-heading"><div><h1>Match configuration</h1><p>Configure your match environment to discover the ideal Playing XI.</p></div><span className="season-tag">IPL {season}</span></div>
    <section className="workspace-panel">
      <div className="panel-heading"><Users size={18}/><h2>Match teams</h2></div>
      <div className="team-choices">
        {teamCard(1, team1, id => {setTeam1(id); if (home === team1) setHome(id);}, team2)}
        <span className="versus">VS</span>
        {teamCard(2, team2, id => {setTeam2(id); if (home === team2) setHome(id);}, team1)}
      </div>
      <div className="panel-heading separated"><MapPin size={18}/><h2>Venue & conditions</h2></div>
      <div className="venue-row">
        <div className="venue-visual"><div className="venue-rings"/><span>VENUE INTELLIGENCE</span></div>
        <div className="venue-control"><div className="control-label">STADIUM</div>
          <label className="select-wrap"><select aria-label="Stadium" value={stadiumId} onChange={e => selectStadium(e.target.value)}>{STADIUMS.map(st => <option key={st.id} value={st.id}>{st.name} · {st.city}</option>)}</select><ChevronDown size={15}/></label>
          <p>{stadium.city} · {stadium.soilType} · {stadium.avgFirstInnings} average first innings</p>
        </div>
      </div>
      <div className="control-label pitch-label">PITCH CONDITIONS</div>
      <div className="pitch-grid">{pitches.map(p => <button key={p.type} className={'pitch-choice' + (pitch === p.type ? ' selected' : '')} aria-pressed={pitch === p.type} onClick={() => setPitch(p.type)}>
        <span className="pitch-swatch" style={{backgroundColor: p.color}}/><strong>{p.type}</strong><small>{p.hint}</small>{pitch === p.type && <Check size={14} className="pitch-check"/>}
      </button>)}</div>
      <div className="control-grid">
        <label><span className="control-label">MATCH TIMING</span><span className="select-wrap"><select value={time} onChange={e => setTime(e.target.value as TimeOfDay)}>{(['Day','Day-Night','Night'] as TimeOfDay[]).map(x => <option key={x}>{x}</option>)}</select><ChevronDown size={15}/></span></label>
        <label><span className="control-label">DEW FACTOR</span><span className="select-wrap"><select value={dew} onChange={e => setDew(e.target.value as typeof dew)}>{['Auto','High','Moderate','Low'].map(x => <option key={x}>{x}</option>)}</select><ChevronDown size={15}/></span></label>
        <label><span className="control-label">HOME ADVANTAGE</span><span className="select-wrap"><select value={home} onChange={e => setHome(e.target.value as typeof home)}><option value="neutral">Neutral venue</option><option value={team1}>{team1} home</option><option value={team2}>{team2} home</option></select><ChevronDown size={15}/></span></label>
        <label><span className="control-label">MATCH FORMAT</span><span className="select-wrap"><select value={format} onChange={e => setFormat(e.target.value as typeof format)}>{['T20 (IPL)','Playoff / High-Pressure','Low-Scoring Defense'].map(x => <option key={x}>{x}</option>)}</select><ChevronDown size={15}/></span></label>
      </div>
      <div className="condition-summary"><CircleDot size={17}/><span>{report.expectedAssistance} assistance · {report.dewFactor} dew · Projected par {report.projectedParFirst}</span></div>
      <button className="weight-toggle" onClick={() => setShowWeights(!showWeights)} aria-expanded={showWeights}><SlidersHorizontal size={16}/> Selection weights <ChevronDown size={15}/></button>
      {showWeights && <div className="weight-grid">{weightLabels.map(([key,label]) => <label key={key}>{label} <b>{weights[key]}</b><input type="range" min="0" max="50" value={weights[key]} onChange={e => setWeights({...weights, [key]: Number(e.target.value)})}/></label>)}<button className="action-secondary" onClick={() => setWeights(DEFAULT_WEIGHTS)}>Reset weights</button></div>}
      <button className="action-primary generate-button" onClick={generate}><Sparkles size={18}/> Generate Playing XI <ArrowRight size={17}/></button>
    </section>
    {result && <section id="xi-results" className="results-section">
      <div className="section-kicker"><span/> GENERATED SQUAD</div>
      <div className="section-heading"><div><h2>Your Playing XI</h2><p>{result.context.matchLabel} · {result.report.stadium.shortName} · {result.report.pitchType}</p></div></div>
      <div className="result-tabs">{[result.context.team1Id,result.context.team2Id].map(id => <button key={id} className={resultTeam === id ? 'selected' : ''} onClick={() => setResultTeam(id)}>{id}</button>)}</div>
      {(() => {
        const xi = currentXI!;
        return <div className="result-grid"><CricketFieldXI result={xi} pitchReport={result.report} season={season} onSelectPlayer={onSelectPlayer} onDropSwap={swap}/>
          <div className="workspace-panel result-info"><div className="control-label">TEAM RATING</div><div className="big-rating">{xi.teamOverallRating}<small> / 100</small></div>
            <div className="rating-lines">{[['Batting',xi.battingRating],['Bowling',xi.bowlingRating],['Balance',xi.balanceRating]].map(([label,val]) => <div key={label}><span>{label}</span><b>{val}</b><i><em style={{width: val + '%'}}/></i></div>)}</div>
            <h3>Selection rationale</h3>{xi.tacticalSummary.map(s => <p key={s}>{s}</p>)}{xi.warnings.map(s => <p className="warning" key={s}>{s}</p>)}
          </div></div>;
      })()}
      <div className="workspace-panel squad-list"><h3>Playing XI & selection notes</h3>
        {currentXI!.xi.map(x => <button className="squad-row" key={x.player.id} onClick={() => onSelectPlayer(x.player)}>
          <span className="row-number">{String(x.battingOrder).padStart(2,'0')}</span><PlayerAvatar player={x.player} season={season} size="sm"/><span><strong>{x.player.name}</strong><small>{x.reason}</small></span><b>{x.ratings.overall}</b>
        </button>)}
        <h3>Bench options</h3><p className="bench-help">Drag a bench player onto the field or choose a player to replace.</p>
        <div className="bench-options">{currentXI!.bench.map(x => <div className="bench-option" key={x.player.id} draggable onDragStart={e => e.dataTransfer.setData('text/plain', x.player.id)}>
          <button onClick={() => onSelectPlayer(x.player)}>{x.player.name} · {x.ratings.overall}</button>
          <select aria-label={'Replace a player with ' + x.player.name} value="" onChange={e => swap(e.target.value, x.player.id)}><option value="">Replace…</option>{currentXI!.xi.map(p => <option key={p.player.id} value={p.player.id}>{p.player.name}</option>)}</select>
        </div>)}</div>{swapMessage && <p role="status">{swapMessage}</p>}
      </div>
    </section>}
  </div>;
}
