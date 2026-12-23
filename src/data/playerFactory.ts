import {
  AvailabilityStatus,
  DataStatus,
  PitchType,
  Player,
  PlayerRole,
  SubRole,
  TeamId,
} from '../types';

export interface PlayerSeed {
  id: string;
  name: string;
  shortName: string;
  team2027: TeamId;
  team2026?: TeamId;
  country: string;
  countryCode: string;
  isOverseas?: boolean;
  battingStyle: string;
  bowlingStyle: string;
  primaryRole: PlayerRole;
  subRole: SubRole;
  isCaptain2027?: boolean;
  isCaptain2026?: boolean;
  isKeeper?: boolean;
  availability?: AvailabilityStatus;
  availabilityNote?: string;
  jerseyNumber: number;
  recentFormIndex: number;
  preferredPitch: PitchType[];
  strengthTags: string[];
  matchupNotes: string;
  matches: number;
  innings?: number;
  runs: number;
  batAvg: number;
  batSR: number;
  hs: string;
  hundreds?: number;
  fifties?: number;
  recentRuns?: number;
  recentSR?: number;
  recentAvg?: number;
  wickets?: number;
  bowlEcon?: number;
  bowlAvg?: number;
  bowlSR?: number;
  bestBowl?: string;
  recentWkts?: number;
  recentEcon?: number;
  catches?: number;
  runOuts?: number;
  stumpings?: number;
  auctionPrice?: string;
  historyNote?: string;
  strongVenues: string[];
  strongAgainst: TeamId[];
  battingAbility: number;
  bowlingAbility: number;
  spinPlaySkill: number;
  pacePlaySkill: number;
  deathSkill: number;
  powerplaySkill: number;
  dataStatus?: DataStatus;
  source?: string;
}

export function createPlayer(seed: PlayerSeed): Player {
  const isBowler = seed.primaryRole === 'Bowler';
  const hasBowling = (seed.wickets ?? 0) > 0 || seed.primaryRole === 'All-Rounder' || isBowler;
  const isSpin = seed.subRole === 'Spin' || /spin|break|orthodox|chinaman|googly/i.test(seed.bowlingStyle);
  const status: DataStatus = seed.dataStatus ?? 'verified';

  const ppSR = Math.round(seed.batSR * (seed.subRole === 'Opener' ? 1.05 : seed.subRole === 'Finisher' ? 0.85 : 0.96));
  const midSR = Math.round(seed.batSR * (seed.subRole === 'Middle-Order' ? 1.02 : 0.94));
  const deathSR = Math.round(
    seed.batSR * (seed.subRole === 'Finisher' ? 1.24 : seed.subRole === 'Middle-Order' ? 1.15 : 1.08)
  );

  const batAvg = seed.batAvg || 12;
  const batSR = seed.batSR || 110;

  return {
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    team2027: seed.team2027,
    team2026: seed.team2026 ?? seed.team2027,
    country: seed.country,
    countryCode: seed.countryCode,
    isOverseas: seed.isOverseas ?? seed.country !== 'India',
    battingStyle: seed.battingStyle,
    bowlingStyle: seed.bowlingStyle,
    primaryRole: seed.primaryRole,
    subRole: seed.subRole,
    isCaptain2027: seed.isCaptain2027,
    isCaptain2026: seed.isCaptain2026,
    isKeeper: seed.isKeeper,
    availability: seed.availability ?? 'Available',
    availabilityNote: seed.availabilityNote,
    jerseyNumber: seed.jerseyNumber,
    recentFormIndex: seed.recentFormIndex,
    preferredPitch: seed.preferredPitch,
    strengthTags: seed.strengthTags,
    matchupNotes: seed.matchupNotes,
    batting: {
      matches: seed.matches,
      innings: seed.innings ?? Math.max(1, Math.round(seed.matches * (isBowler ? 0.35 : 0.93))),
      runs: seed.runs,
      average: batAvg,
      strikeRate: batSR,
      highestScore: seed.hs,
      centuries: seed.hundreds ?? 0,
      fifties: seed.fifties ?? Math.floor(seed.runs / 250),
      recentSeasonRuns: seed.recentRuns ?? Math.round(Math.min(seed.runs, batAvg * 11)),
      recentSeasonSR: seed.recentSR ?? Math.round(batSR + 3),
      recentSeasonAvg: seed.recentAvg ?? Number((batAvg * 1.04).toFixed(1)),
      phases: {
        powerplaySR: ppSR,
        middleSR: midSR,
        deathSR,
        boundaryPct: Math.min(82, Math.max(32, Math.round(batSR * 0.42))),
        vsPaceSR: Math.round(batSR * (seed.pacePlaySkill / 84)),
        vsSpinSR: Math.round(batSR * (seed.spinPlaySkill / 84)),
        status: 'estimated',
      },
      source: seed.source ?? (status === 'verified' ? 'IPLT20.com · MyKhel' : 'IPL XPERT Snapshot (Est.)'),
      status,
    },
    bowling: hasBowling
      ? {
          matches: seed.matches,
          wickets: seed.wickets ?? 0,
          economy: seed.bowlEcon ?? 8.4,
          average: seed.bowlAvg ?? 29.0,
          strikeRate: seed.bowlSR ?? 20.5,
          bestFigures: seed.bestBowl ?? '2/28',
          recentSeasonWkts: seed.recentWkts ?? Math.max(1, Math.round((seed.wickets ?? 10) / Math.max(1, seed.matches / 14))),
          recentSeasonEcon: seed.recentEcon ?? Number(((seed.bowlEcon ?? 8.4) - 0.1).toFixed(2)),
          phases: {
            dotBallPct: isSpin ? 36 : 41,
            powerplayEcon: Number(((seed.bowlEcon ?? 8.4) + (isSpin ? -0.4 : -0.5)).toFixed(2)),
            powerplayWkts: Math.round((seed.wickets ?? 0) * (isSpin ? 0.16 : 0.34)),
            middleEcon: Number(((seed.bowlEcon ?? 8.4) - 0.45).toFixed(2)),
            middleWkts: Math.round((seed.wickets ?? 0) * (isSpin ? 0.68 : 0.32)),
            deathEcon: Number(((seed.bowlEcon ?? 8.4) + (isSpin ? 1.1 : 1.0)).toFixed(2)),
            deathWkts: Math.round((seed.wickets ?? 0) * (isSpin ? 0.16 : 0.34)),
            status: 'estimated',
          },
          source: seed.source ?? (status === 'verified' ? 'IPLT20.com · MyKhel' : 'IPL XPERT Snapshot (Est.)'),
          status,
        }
      : undefined,
    fielding: {
      catches: seed.catches ?? Math.round(seed.matches * (seed.isKeeper ? 0.65 : 0.36)),
      runOuts: seed.runOuts ?? Math.round(seed.matches * 0.08),
      stumpings: seed.stumpings ?? (seed.isKeeper ? Math.round(seed.matches * 0.16) : 0),
      fieldingScore: seed.isKeeper ? 84 : Math.min(96, Math.round(68 + seed.recentFormIndex * 0.24)),
      status: 'estimated',
    },
    auctionPrice: seed.auctionPrice ?? 'Retained',
    history: [
      {
        season: '2027',
        team: seed.team2027,
        price: seed.auctionPrice ?? 'Retained',
        type:
          seed.team2026 && seed.team2026 !== seed.team2027
            ? 'Traded'
            : seed.auctionPrice?.includes('Auction')
            ? 'Auction'
            : 'Retained',
      },
      ...(seed.team2026 && seed.team2026 !== seed.team2027
        ? [
            {
              season: '2026',
              team: seed.team2026,
              price: 'Previous Club',
              type: 'Released' as const,
            },
          ]
        : []),
    ],
    source: seed.source ?? (status === 'verified' ? 'IPLT20.com · ESPNcricinfo' : 'IPL XPERT Model Estimate'),
    lastUpdated: '22 Dec 2026',
    dataStatus: status,
    strongVenues: seed.strongVenues,
    strongAgainst: seed.strongAgainst,
    battingAbility: seed.battingAbility,
    bowlingAbility: seed.bowlingAbility,
    spinPlaySkill: seed.spinPlaySkill,
    pacePlaySkill: seed.pacePlaySkill,
    deathSkill: seed.deathSkill,
    powerplaySkill: seed.powerplaySkill,
  };
}
