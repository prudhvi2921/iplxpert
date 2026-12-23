import { useMemo, useState } from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Player, SeasonId, TeamId, MatchContext } from '../types';
import { PLAYERS, getPlayerTeam } from '../data/players';
import { TEAM_LIST, TEAMS } from '../data/teams';
import { STADIUM_MAP } from '../data/stadiums';
import { analyzePitch } from '../engine/pitchEngine';
import { calculatePlayerRatings } from '../engine/ratingEngine';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { TeamLogo } from '../components/TeamLogo';

function useBaseline(season: SeasonId) {
  return useMemo(() => {
    const context: MatchContext = { season, matchLabel: 'Baseline', team1Id: 'RCB', team2Id: 'GT', stadiumId: 'chinnaswamy', homeTeamId: 'neutral', pitchType: 'Balanced', matchFormat: 'T20 (IPL)', timeOfDay: 'Night' };
    const report = analyzePitch(STADIUM_MAP[context.stadiumId], context.pitchType, context.timeOfDay);
    return (p: Player) => calculatePlayerRatings(p, context, report);
  }, [season]);
}

export function PlayerLibrary({season,onSelectPlayer}: {season: SeasonId; onSelectPlayer: (p: Player) => void}) {
  const [query,setQuery] = useState('');
  const [team,setTeam] = useState<TeamId | 'all'>('all');
  const [role,setRole] = useState('all');
  const [limit,setLimit] = useState(24);
  const rate = useBaseline(season);
  const players = useMemo(() => PLAYERS.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) && (team === 'all' || getPlayerTeam(p,season) === team) && (role === 'all' || p.primaryRole === role)), [query,team,role,season]);
  return <div className="workspace-page">
    <div className="section-kicker"><span/> PLAYER DATABASE</div>
    <div className="section-heading"><div><h1>Player library</h1><p>Explore profiles, form and skill ratings across IPL franchises.</p></div><span className="season-tag">{players.length} players</span></div>
    <div className="filter-bar">
      <label className="search-field"><Search size={17}/><input placeholder="Search players" value={query} onChange={e => {setQuery(e.target.value); setLimit(24);}}/></label>
      <select aria-label="Filter team" value={team} onChange={e => {setTeam(e.target.value as typeof team); setLimit(24);}}><option value="all">All teams</option>{TEAM_LIST.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
      <select aria-label="Filter role" value={role} onChange={e => {setRole(e.target.value); setLimit(24);}}><option value="all">All roles</option>{['Batter','Wicketkeeper','All-Rounder','Bowler'].map(r => <option key={r}>{r}</option>)}</select>
    </div>
    <div className="player-grid">{players.slice(0,limit).map(p => {
      const rating = rate(p); const id = getPlayerTeam(p,season);
      return <button className="profile-card" key={p.id} onClick={() => onSelectPlayer(p)} style={{'--team-color': TEAMS[id].primaryColor} as React.CSSProperties}>
        <div className="profile-top"><PlayerAvatar player={p} season={season} size="lg"/><span className="profile-rating">{rating.overall}<small>OVR</small></span></div>
        <div className="profile-name">{p.name}</div><div className="profile-team"><TeamLogo teamId={id} size="xs"/> {id} · {p.subRole}</div>
        <div className="profile-stats"><span>Form <b>{rating.currentForm}</b></span><span>Pitch fit <b>{rating.pitchSuitability}</b></span></div>
      </button>;
    })}</div>
    {!players.length && <p className="empty-state">No players match these filters.</p>}
    {players.length > limit && <button className="action-secondary load-more" onClick={() => setLimit(limit+24)}>Show more players</button>}
  </div>;
}

export function Analytics({season,onSelectPlayer}: {season: SeasonId; onSelectPlayer: (p: Player) => void}) {
  const [first,setFirst] = useState(PLAYERS[0].id);
  const [second,setSecond] = useState(PLAYERS[1].id);
  const [team1,setTeam1] = useState<TeamId>('RCB');
  const [team2,setTeam2] = useState<TeamId>('GT');
  const rate = useBaseline(season);
  const a = PLAYERS.find(p => p.id === first)!; const b = PLAYERS.find(p => p.id === second)!;
  const ar = rate(a); const br = rate(b);
  const stats: Array<[string,number,number]> = [
    ['Batting average',a.batting.average,b.batting.average], ['Strike rate',a.batting.strikeRate,b.batting.strikeRate],
    ['Runs',a.batting.runs,b.batting.runs], ['Wickets',a.bowling?.wickets ?? 0,b.bowling?.wickets ?? 0],
    ['Economy',a.bowling?.economy ?? 0,b.bowling?.economy ?? 0], ['Recent form',ar.currentForm,br.currentForm],
    ['Venue rating',ar.stadiumPerformance,br.stadiumPerformance], ['Pitch fit',ar.pitchSuitability,br.pitchSuitability],
    ['Matchup rating',ar.oppositionMatchup,br.oppositionMatchup], ['Home / away',ar.homeAway,br.homeAway],
  ];
  const teamData = [
    {metric:'Batting',[team1]:TEAMS[team1].battingStrength,[team2]:TEAMS[team2].battingStrength},
    {metric:'Bowling',[team1]:TEAMS[team1].bowlingStrength,[team2]:TEAMS[team2].bowlingStrength},
    {metric:'Pace',[team1]:TEAMS[team1].paceStrength,[team2]:TEAMS[team2].paceStrength},
    {metric:'Spin',[team1]:TEAMS[team1].spinStrength,[team2]:TEAMS[team2].spinStrength},
  ];
  const playerSelect = (id: string, change: (v:string)=>void) => <select aria-label="Compare player" value={id} onChange={e => change(e.target.value)}>{PLAYERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>;
  return <div className="workspace-page">
    <div className="section-kicker"><span/> ANALYTICS STUDIO</div>
    <div className="section-heading"><div><h1>Compare performance</h1><p>Explore player statistics and franchise strengths side by side.</p></div></div>
    <section className="workspace-panel"><div className="panel-heading"><ArrowLeftRight size={18}/><h2>Player comparison</h2></div>
      <div className="compare-select">{playerSelect(first,setFirst)}{playerSelect(second,setSecond)}</div>
      <div className="compare-profiles">{[a,b].map((p,i) => <button key={i} className="compare-person" onClick={() => onSelectPlayer(p)}><PlayerAvatar player={p} season={season} size="lg"/><span><strong>{p.name}</strong><small>{getPlayerTeam(p,season)} · {p.primaryRole}</small></span></button>)}</div>
      <div className="compare-stats">{stats.map(([label,x,y]) => <div className="compare-line" key={label}><b>{x}</b><div><span>{label}</span><div className="compare-track"><i style={{width:(x/Math.max(x,y,1)*100)+'%'}}/><i style={{width:(y/Math.max(x,y,1)*100)+'%'}}/></div></div><b>{y}</b></div>)}</div>
    </section>
    <section className="workspace-panel"><div className="panel-heading"><h2>Team strength comparison</h2></div>
      <div className="compare-select">{[[team1,setTeam1,team2],[team2,setTeam2,team1]].map(([id,set,other],i) => <select key={i} aria-label="Compare team" value={id as string} onChange={e => (set as (v:TeamId)=>void)(e.target.value as TeamId)}>{TEAM_LIST.filter(t => t.id !== other).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>)}</div>
      <div className="chart-box"><ResponsiveContainer width="100%" height="100%"><BarChart data={teamData} barGap={5}><CartesianGrid stroke="#26313b" vertical={false}/><XAxis dataKey="metric" stroke="#a0aab6"/><YAxis domain={[0,100]} stroke="#a0aab6"/><Tooltip contentStyle={{background:'#141c25',border:'1px solid #35414b',borderRadius:12}}/><Bar dataKey={team1} fill="#b8f34a" radius={[5,5,0,0]}/><Bar dataKey={team2} fill="#5c8dd9" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div>
      <div className="chart-legend"><span><i/> {team1}</span><span><i/> {team2}</span></div>
    </section>
  </div>;
}
