import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CalendarDays, ChevronDown, Crosshair, Layers3, MapPin, Menu, Moon, Search, Shield, Sun, UserRound, Users, X } from 'lucide-react';
import { AppTab, MatchContext, Player, SeasonId, TeamId } from './types';
import { TEAM_LIST } from './data/teams';
import { PLAYERS } from './data/players';
import { STADIUMS, STADIUM_MAP } from './data/stadiums';
import { analyzePitch } from './engine/pitchEngine';
import { calculatePlayerRatings } from './engine/ratingEngine';
import { PlayerModal } from './components/PlayerModal';
import { TeamsPage } from './pages/TeamsPage';
import { DashboardPage } from './pages/DashboardPage';
import { PitchAnalysisPage } from './pages/PitchAnalysisPage';
import { Predictor } from './pages/Predictor';
import { PlayerLibrary, Analytics } from './pages/Explore';

const links: Array<{ id: AppTab; label: string }> = [
  { id: 'dashboard', label: 'Home' }, { id: 'teams', label: 'Teams' },
  { id: 'players', label: 'Players' }, { id: 'pitch', label: 'Stadiums' },
  { id: 'predictor', label: 'AI Playing XI' }, { id: 'matchups', label: 'Analytics' },
];
function tabFromHash(): AppTab {
  const id = window.location.hash.slice(1);
  return links.find(link => link.id === id)?.id ?? 'dashboard';
}

export function Brand() {
  return <span className="brand"><span className="brand-mark"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M8 27 19 7h6L14 27H8Z" fill="currentColor"/><path d="m18 32 11-20h5L23 32h-5Z" fill="currentColor" opacity=".65"/><path d="M6 32h10" stroke="currentColor" strokeWidth="2"/></svg></span><span>IPL <b>XPERT</b><small>CRICKET INTELLIGENCE</small></span></span>;
}

function Home({ season, navigate }: { season: SeasonId; navigate: (tab: AppTab) => void }) {
  return <>
    <section className="hero">
      <div className="hero-photo" />
      <div className="hero-shade" />
      <div className="hero-content">
        <div className="eyebrow"><span className="signal-dot"/> AI-POWERED CRICKET ANALYTICS</div>
        <h1>BUILD YOUR<br/><span>PERFECT PLAYING XI.</span></h1>
        <p>Go beyond statistics. Analyse every pitch, player, stadium and matchup to create your winning IPL combination.</p>
        <div className="hero-actions">
          <button className="action-primary" onClick={() => navigate('predictor')}>Build my Playing XI <ArrowRight size={18}/></button>
          <button className="action-secondary" onClick={() => navigate('teams')}><Layers3 size={17}/> Explore IPL teams</button>
        </div>
      </div>
      <div className="hero-caption"><span className="caption-line"/> MELBOURNE CRICKET GROUND <span> / </span> FLOODLIGHTS</div>
      <div className="hero-index"><span>01</span> / 01</div>
    </section>
    <section className="metrics-strip" aria-label="Database overview">
      {[
        { icon: Shield, value: TEAM_LIST.length, label: 'IPL franchises', detail: 'Teams in database' },
        { icon: Users, value: PLAYERS.length, label: 'Player database', detail: 'Player profiles' },
        { icon: MapPin, value: STADIUMS.length, label: 'Stadium intelligence', detail: 'Venues analysed' },
      ].map(({icon: Icon, value, label, detail}) => <div className="metric" key={label}>
        <span className="metric-icon"><Icon size={21}/></span><div><div className="metric-value">{value}</div><div className="metric-label">{label}</div></div><span className="metric-detail">{detail}</span>
      </div>)}
    </section>
    <section className="home-next">
      <div className="section-kicker"><span/> MATCH WORKSPACE</div>
      <div className="section-heading"><div><h2>Start with a match</h2><p>Set the teams and conditions for your next Playing XI.</p></div><span className="season-tag"><CalendarDays size={14}/> IPL {season}</span></div>
      <div className="quick-start">
        <div className="quick-icon"><Crosshair size={25}/></div>
        <div><h3>Playing XI simulator</h3><p>Configure a venue, pitch and match conditions, then generate a balanced squad.</p></div>
        <button className="action-secondary" onClick={() => navigate('predictor')}>Configure match <ArrowRight size={16}/></button>
      </div>
    </section>
  </>;
}

export function App() {
  const [tab, setTab] = useState<AppTab>(tabFromHash);
  const [season, setSeason] = useState<SeasonId>('2027');
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [player, setPlayer] = useState<Player | null>(null);
  const [initialTeam, setInitialTeam] = useState<TeamId>('SRH');
  const [fixture, setFixture] = useState<{team2: TeamId; stadiumId: string; label: string} | null>(null);
  const [theme, setTheme] = useState<'midnight' | 'graphite'>(() => localStorage.getItem('xpert-theme') === 'graphite' ? 'graphite' : 'midnight');
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState(() => localStorage.getItem('xpert-profile') || '');
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('xpert-theme', theme); }, [theme]);
  useEffect(() => { localStorage.setItem('xpert-profile', profileName); }, [profileName]);
  const navigate = (next: AppTab) => { setTab(next); window.location.hash = next; setMenu(false); window.scrollTo({top: 0, behavior: 'smooth'}); };
  useEffect(() => {
    const changed = () => { setTab(tabFromHash()); setMenu(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', changed); return () => window.removeEventListener('hashchange', changed);
  }, []);
  const context: MatchContext = useMemo(() => ({ season, matchLabel: 'Player profile', team1Id: 'SRH', team2Id: 'RCB', stadiumId: 'chinnaswamy', homeTeamId: 'RCB', pitchType: 'Balanced', matchFormat: 'T20 (IPL)', timeOfDay: 'Night' }), [season]);
  const ratings = useMemo(() => player ? calculatePlayerRatings(player, context, analyzePitch(STADIUM_MAP[context.stadiumId], context.pitchType, context.timeOfDay)) : null, [player, context]);
  const matches = query.trim() ? PLAYERS.filter(p => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8) : [];
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSearch(false); setPlayer(null); setMenu(false); setProfileOpen(false); } };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, []);
  return <div className="app-shell">
    <header className="topbar"><div className="nav-inner">
      <button className="brand-button" onClick={() => navigate('dashboard')} aria-label="IPL XPERT home"><Brand/></button>
      <nav className={menu ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
        {links.map(l => <button key={l.id} className={tab === l.id ? 'nav-link active' : 'nav-link'} onClick={() => {if (l.id === 'predictor') setFixture(null); navigate(l.id);}} aria-current={tab === l.id ? 'page' : undefined}>{l.label}</button>)}
      </nav>
      <div className="nav-tools">
        <label className="season-select"><CalendarDays size={15}/><select aria-label="Season" value={season} onChange={e => setSeason(e.target.value as SeasonId)}><option value="2027">2027</option><option value="2026">2026</option></select><ChevronDown size={13}/></label>
        <button className="icon-button" aria-label="Search players" onClick={() => {setSearch(true); setQuery('');}}><Search size={19}/></button>
        <button className="icon-button theme-button" aria-label={'Switch to ' + (theme === 'midnight' ? 'graphite' : 'midnight') + ' theme'} onClick={() => setTheme(theme === 'midnight' ? 'graphite' : 'midnight')}>{theme === 'midnight' ? <Moon size={18}/> : <Sun size={18}/>}</button>
        <button className="icon-button" aria-label="Local profile" onClick={() => setProfileOpen(true)}><UserRound size={18}/></button>
        <button className="icon-button mobile-menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
      </div>
    </div></header>
    <main className={tab === 'dashboard' ? 'main-content home-content' : 'main-content inner-content'}>
      <AnimatePresence mode="wait"><motion.div key={tab} initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -4}} transition={{duration: .18}}>
        {tab === 'dashboard' && <><Home season={season} navigate={next => {if (next === 'predictor') setFixture(null); navigate(next);}}/>
          <div className="dashboard-details"><DashboardPage season={season} onNavigate={navigate} onSelectPlayer={setPlayer} onLaunchFixture={(a,b,stadiumId,label) => {setInitialTeam(a); setFixture({team2:b,stadiumId,label}); navigate('predictor');}}/></div></>}
        {tab === 'predictor' && <Predictor key={season + initialTeam + (fixture?.label ?? '')} season={season} initialTeam={initialTeam} fixture={fixture} onSelectPlayer={setPlayer}/>}
        {tab === 'teams' && <TeamsPage season={season} onSelectPlayer={setPlayer} onLaunchTeamPredictor={id => {setInitialTeam(id); setFixture(null); navigate('predictor');}}/>}
        {tab === 'pitch' && <PitchAnalysisPage/>}
        {tab === 'players' && <PlayerLibrary season={season} onSelectPlayer={setPlayer}/>}
        {tab === 'matchups' && <Analytics season={season} onSelectPlayer={setPlayer}/>}
      </motion.div></AnimatePresence>
    </main>
    <footer className="site-footer"><Brand/><span>Every Pitch. Every Player. The Perfect XI.</span><span>Stadium photograph by Pattav2 · <a href="https://commons.wikimedia.org/wiki/File:MCG_under_lights.jpg">Wikimedia Commons</a></span></footer>
    <PlayerModal player={player} ratings={ratings} season={season} onClose={() => setPlayer(null)}/>
    {profileOpen && <div className="overlay" onClick={() => setProfileOpen(false)}><div className="search-dialog profile-dialog" role="dialog" aria-modal="true" aria-label="Local profile" onClick={e => e.stopPropagation()}>
      <div className="panel-heading"><UserRound size={18}/><h2>Local profile</h2><button className="profile-close" aria-label="Close profile" onClick={() => setProfileOpen(false)}><X size={18}/></button></div>
      <label className="control-label" htmlFor="profile-name">DISPLAY NAME</label><input id="profile-name" autoFocus value={profileName} onChange={e => setProfileName(e.target.value)} placeholder="Enter a display name" maxLength={40}/>
      <p>Saved on this device with your appearance preference.</p><button className="action-primary" onClick={() => setProfileOpen(false)}>Done</button>
    </div></div>}
    {search && <div className="overlay" onClick={() => setSearch(false)}><div className="search-dialog" role="dialog" aria-modal="true" aria-label="Search players" onClick={e => e.stopPropagation()}>
      <div className="search-input"><Search size={19}/><input autoFocus placeholder="Search player database…" value={query} onChange={e => setQuery(e.target.value)}/><button aria-label="Close search" onClick={() => setSearch(false)}><X size={18}/></button></div>
      {query && <div className="search-results">{matches.length ? matches.map(p => <button key={p.id} onClick={() => {setSearch(false); setPlayer(p);}}>{p.name}<span>{p.primaryRole}</span></button>) : <p>No players found.</p>}</div>}
    </div></div>}
  </div>;
}
