export type TeamId =
  | 'RCB'
  | 'GT'
  | 'SRH'
  | 'RR'
  | 'PBKS'
  | 'DC'
  | 'KKR'
  | 'CSK'
  | 'MI'
  | 'LSG';

export type SeasonId = '2027' | '2026';

export type PlayerRole =
  | 'Batter'
  | 'Wicketkeeper'
  | 'All-Rounder'
  | 'Bowler';

export type SubRole =
  | 'Opener'
  | 'Top-Order'
  | 'Middle-Order'
  | 'Finisher'
  | 'Batting AR'
  | 'Bowling AR'
  | 'Pace'
  | 'Spin';

export type PitchType =
  | 'Dry'
  | 'Green'
  | 'Flat Batting'
  | 'Slow'
  | 'Turning'
  | 'Bouncy'
  | 'Balanced';

export type SoilType = 'Red Soil' | 'Black Soil' | 'Mixed Soil' | 'Clay Blend';

export type TimeOfDay = 'Day' | 'Night' | 'Day-Night';

export type MatchFormat = 'T20 (IPL)' | 'Playoff / High-Pressure' | 'Low-Scoring Defense';

export type DataStatus = 'verified' | 'estimated';

export type AvailabilityStatus = 'Available' | 'Questionable' | 'Unavailable' | 'Retired / Mentor';

export interface PhaseBattingStats {
  powerplaySR: number;
  middleSR: number;
  deathSR: number;
  boundaryPct: number;
  vsPaceSR: number;
  vsSpinSR: number;
  status: DataStatus;
}

export interface PhaseBowlingStats {
  dotBallPct: number;
  powerplayEcon: number;
  powerplayWkts: number;
  middleEcon: number;
  middleWkts: number;
  deathEcon: number;
  deathWkts: number;
  status: DataStatus;
}

export interface BattingStats {
  matches: number;
  innings: number;
  runs: number;
  average: number;
  strikeRate: number;
  highestScore: string;
  centuries: number;
  fifties: number;
  fours?: number;
  sixes?: number;
  recentSeasonRuns: number;
  recentSeasonSR: number;
  recentSeasonAvg: number;
  phases: PhaseBattingStats;
  source: string;
  status: DataStatus;
}

export interface BowlingStats {
  matches: number;
  wickets: number;
  economy: number;
  average: number;
  strikeRate: number;
  bestFigures: string;
  recentSeasonWkts: number;
  recentSeasonEcon: number;
  phases: PhaseBowlingStats;
  source: string;
  status: DataStatus;
}

export interface FieldingStats {
  catches: number;
  runOuts: number;
  stumpings: number;
  fieldingScore: number; // 0-100 derived contribution
  status: DataStatus;
}

export interface AuctionHistoryEntry {
  season: string;
  team: TeamId;
  price: string;
  type: 'Retained' | 'Auction' | 'Traded' | 'Replacement' | 'Released';
}

export interface Player {
  id: string;
  name: string;
  shortName: string;
  team2027: TeamId;
  team2026: TeamId;
  country: string;
  countryCode: string;
  isOverseas: boolean;
  battingStyle: string;
  bowlingStyle: string;
  primaryRole: PlayerRole;
  subRole: SubRole;
  isCaptain2027?: boolean;
  isCaptain2026?: boolean;
  isViceCaptain?: boolean;
  isKeeper?: boolean;
  availability: AvailabilityStatus;
  availabilityNote?: string;
  jerseyNumber: number;
  age?: number;
  recentFormIndex: number; // 0-100 derived from recent IPL/T20 form
  preferredPitch: PitchType[];
  strengthTags: string[];
  matchupNotes: string;
  batting: BattingStats;
  bowling?: BowlingStats;
  fielding: FieldingStats;
  auctionPrice?: string;
  history: AuctionHistoryEntry[];
  source: string;
  lastUpdated: string;
  dataStatus: DataStatus;
  /** Team-specific historical affinity bonuses (venue ids where player excels) */
  strongVenues: string[];
  /** Teams this player historically performs strongly against */
  strongAgainst: TeamId[];
  /** Base batting/bowling skill anchors for transparent 0-100 ratings */
  battingAbility: number;
  bowlingAbility: number;
  spinPlaySkill: number;
  pacePlaySkill: number;
  deathSkill: number;
  powerplaySkill: number;
}

export interface TeamInfo {
  id: TeamId;
  name: string;
  shortName: string;
  city: string;
  captain2027: string;
  captain2026: string;
  coach: string;
  homeStadiumId: string;
  secondaryStadiumId?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  titles: number[];
  ipl2026Rank: number;
  ipl2026Record: string;
  ipl2026NRR: string;
  homeWinPct: number;
  awayWinPct: number;
  battingStrength: number;
  bowlingStrength: number;
  spinStrength: number;
  paceStrength: number;
  balanceScore: number;
  recentForm: ('W' | 'L' | 'NR')[];
  teamCombination: string;
  summary: string;
  source: string;
  lastUpdated: string;
}

export interface Stadium {
  id: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  homeTeamId: TeamId;
  defaultPitch: PitchType;
  possiblePitches: PitchType[];
  soilType: SoilType;
  avgFirstInnings: number;
  avgSecondInnings: number;
  avgWicketsPace: number;
  avgWicketsSpin: number;
  avgTotalWickets: number;
  paceAssist: number; // 0-100
  spinAssist: number; // 0-100
  battingFriendliness: number; // 0-100
  bounceRating: number; // 0-100
  dewLikelihood: number; // 0-100
  boundarySquare: string;
  boundaryStraight: string;
  boundaryCategory: 'Small' | 'Medium' | 'Large';
  chaseWinPct: number;
  batFirstWinPct: number;
  tossDecisionTrend: 'Bowl First' | 'Bat First' | 'Neutral';
  matchesHosted: number;
  highestTotal: string;
  altitude?: string;
  weatherBaseline: {
    tempC: number;
    humidityPct: number;
    windKmh: number;
    condition: string;
  };
  pitchNotes: string;
  dataStatus: DataStatus;
  source: string;
  lastUpdated: string;
}

export interface WeightConfig {
  recentForm: number;
  stadiumPerf: number;
  pitchSuitability: number;
  overallIPL: number;
  oppositionMatchup: number;
  homeAway: number;
  teamBalance: number;
}

export interface PlayerRatings {
  overall: number;
  currentForm: number;
  pitchSuitability: number;
  stadiumPerformance: number;
  oppositionMatchup: number;
  homeAway: number;
  batting: number;
  bowling: number;
  fielding: number;
  weightedSelectionScore: number;
  strengths: string[];
  concerns: string[];
}

export interface PitchAnalysisReport {
  stadium: Stadium;
  pitchType: PitchType;
  timeOfDay: TimeOfDay;
  dewFactor: 'High' | 'Moderate' | 'Low';
  dewPct: number;
  expectedAssistance: 'Spinners' | 'Fast Bowlers' | 'Batters' | 'Balanced (Seam & Spin)';
  battingDifficulty: 'Easy' | 'Moderate' | 'Challenging' | 'High Variance';
  paceAssistScore: number;
  spinAssistScore: number;
  battingScore: number;
  bounceScore: number;
  projectedParFirst: number;
  projectedParSecond: number;
  recommendedToss: 'Bowl First (Chase)' | 'Bat First (Defend)' | 'Toss Neutral';
  suggestedSplit: {
    batters: number;
    allRounders: number;
    pacers: number;
    spinners: number;
  };
  confidencePct: number;
  characteristics: string[];
  selectionAdvice: string[];
  dataExplanation: string;
}

export interface MatchContext {
  season: SeasonId;
  matchLabel: string;
  team1Id: TeamId;
  team2Id: TeamId;
  stadiumId: string;
  homeTeamId: TeamId | 'neutral';
  pitchType: PitchType;
  matchFormat: MatchFormat;
  timeOfDay: TimeOfDay;
  humidityPct?: number;
  dewOverride?: 'Auto' | 'High' | 'Moderate' | 'Low';
}

export interface SelectedXIPlayer {
  player: Player;
  ratings: PlayerRatings;
  slotLabel: string;
  battingOrder: number;
  reason: string;
}

export interface GeneratedXIResult {
  teamId: TeamId;
  xi: SelectedXIPlayer[];
  bench: Array<{ player: Player; ratings: PlayerRatings }>;
  impactOptions: Array<{ player: Player; ratings: PlayerRatings }>;
  overseasCount: number;
  keeperCount: number;
  bowlingOptionsCount: number;
  paceCount: number;
  spinCount: number;
  allRounderCount: number;
  teamOverallRating: number;
  battingRating: number;
  bowlingRating: number;
  balanceRating: number;
  tacticalSummary: string[];
  warnings: string[];
  fieldPositions: Array<{
    playerId: string;
    x: number; // percentage 0-100 on pitch graphic
    y: number; // percentage 0-100 on pitch graphic
    zone: string;
  }>;
}

export type AppTab =
  | 'dashboard'
  | 'predictor'
  | 'pitch'
  | 'players'
  | 'teams'
  | 'matchups';
