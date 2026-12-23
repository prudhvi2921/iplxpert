import {
  MatchContext,
  PitchAnalysisReport,
  Player,
  PlayerRatings,
  TeamId,
  WeightConfig,
} from '../types';
import { getPlayerTeam } from '../data/players';

export const DEFAULT_WEIGHTS: WeightConfig = {
  recentForm: 25,
  stadiumPerf: 15,
  pitchSuitability: 15,
  overallIPL: 15,
  oppositionMatchup: 10,
  homeAway: 10,
  teamBalance: 10,
};

function clamp(n: number, min = 35, max = 99): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function isSpinner(player: Player): boolean {
  return (
    player.subRole === 'Spin' ||
    /spin|break|orthodox|chinaman|wrist|mystery|googly/i.test(player.bowlingStyle)
  );
}

export function isPacer(player: Player): boolean {
  return (
    player.subRole === 'Pace' ||
    /fast|medium|swing|slingy/i.test(player.bowlingStyle)
  );
}

export function calculatePlayerRatings(
  player: Player,
  context: MatchContext,
  pitchReport: PitchAnalysisReport,
  weights: WeightConfig = DEFAULT_WEIGHTS
): PlayerRatings {
  const playerTeam: TeamId = getPlayerTeam(player, context.season);
  const opponentId: TeamId =
    playerTeam === context.team1Id ? context.team2Id : context.team1Id;
  const isHome =
    context.homeTeamId === 'neutral' ? null : context.homeTeamId === playerTeam;

  // 1. Batting & Bowling Ratings
  const experienceBonus = Math.min(6, Math.sqrt(player.batting.matches) * 0.32);
  const battingRating =
    player.primaryRole === 'Bowler'
      ? clamp(player.battingAbility, 10, 62)
      : clamp(player.battingAbility * 0.88 + player.recentFormIndex * 0.12 + experienceBonus * 0.4, 52, 97);

  const bowlingRating =
    player.primaryRole === 'Bowler'
      ? clamp(player.bowlingAbility * 0.88 + player.recentFormIndex * 0.12 + experienceBonus * 0.35, 62, 99)
      : player.primaryRole === 'All-Rounder'
      ? clamp(player.bowlingAbility * 0.92 + experienceBonus * 0.25, 35, 94)
      : clamp(player.bowlingAbility, 6, 48);

  const fieldingRating = clamp(player.fielding.fieldingScore, 55, 97);

  // 2. Current Form Rating
  const currentForm = clamp(player.recentFormIndex, 55, 98);

  // 3. Pitch Suitability Rating
  let pitchScore = 70;
  if (player.preferredPitch.includes(pitchReport.pitchType)) {
    pitchScore += 14;
  }
  const spinner = isSpinner(player);
  const pacer = isPacer(player);

  if (pitchReport.expectedAssistance === 'Spinners') {
    if (spinner && (player.primaryRole === 'Bowler' || player.primaryRole === 'All-Rounder')) {
      pitchScore += 15;
    } else if (player.primaryRole !== 'Bowler' && player.spinPlaySkill >= 86) {
      pitchScore += 12;
    } else if (pacer && player.deathSkill >= 84) {
      pitchScore += 4;
    } else if (pacer) {
      pitchScore -= 6;
    }
  } else if (pitchReport.expectedAssistance === 'Fast Bowlers') {
    if (pacer && (player.primaryRole === 'Bowler' || player.primaryRole === 'All-Rounder')) {
      pitchScore += 15;
    } else if (player.primaryRole !== 'Bowler' && player.pacePlaySkill >= 86) {
      pitchScore += 11;
    } else if (spinner && player.bowlingAbility < 88) {
      pitchScore -= 8;
    }
  } else if (pitchReport.expectedAssistance === 'Batters') {
    if (player.primaryRole === 'Batter' || player.primaryRole === 'Wicketkeeper') {
      pitchScore += 12;
    }
    if (player.primaryRole === 'Bowler' && player.deathSkill >= 88) {
      pitchScore += 10;
    }
    if (player.primaryRole === 'Bowler' && player.bowlingAbility >= 90) {
      pitchScore += 6;
    }
  } else {
    pitchScore += 7;
  }

  // Dew impact for night games
  if (pitchReport.dewFactor === 'High') {
    if (spinner && player.bowlingAbility < 89) pitchScore -= 6;
    if (player.primaryRole !== 'Bowler' && player.pacePlaySkill >= 85) pitchScore += 5;
  }
  const pitchSuitability = clamp(pitchScore, 50, 98);

  // 4. Stadium Performance Rating
  let stadiumScore = 71;
  if (player.strongVenues.includes(context.stadiumId)) {
    stadiumScore += 18;
  } else if (isHome) {
    stadiumScore += 8;
  }
  if (pitchReport.stadium.boundaryCategory === 'Small' && player.batting.strikeRate >= 150) {
    stadiumScore += 5;
  }
  if (pitchReport.stadium.boundaryCategory === 'Large' && spinner) {
    stadiumScore += 6;
  }
  const stadiumPerformance = clamp(stadiumScore, 52, 97);

  // 5. Opposition Matchup Rating
  let matchupScore = 72;
  if (player.strongAgainst.includes(opponentId)) {
    matchupScore += 15;
  }
  if (player.primaryRole === 'All-Rounder') {
    matchupScore += 4;
  }
  if (context.matchFormat === 'Playoff / High-Pressure' && player.batting.matches >= 80) {
    matchupScore += 6;
  }
  const oppositionMatchup = clamp(matchupScore, 55, 96);

  // 6. Home/Away Rating
  const homeAway = clamp(
    isHome === null
      ? 75
      : isHome
      ? 80 + (player.strongVenues.includes(context.stadiumId) ? 10 : 4)
      : 72 + (player.batting.matches >= 70 ? 7 : 0),
    58,
    96
  );

  // 7. Overall IPL Career Baseline
  let coreSkill = battingRating;
  if (player.primaryRole === 'Bowler') coreSkill = bowlingRating;
  else if (player.primaryRole === 'All-Rounder') {
    coreSkill = battingRating * 0.56 + bowlingRating * 0.44 + 8;
  }
  const overallIPL = clamp(coreSkill * 0.72 + player.recentFormIndex * 0.24 + experienceBonus * 0.65, 55, 97);

  // 8. Role & Balance Suitability
  let roleSuitability = 74;
  if (player.isKeeper) roleSuitability += 8;
  if (player.primaryRole === 'All-Rounder') roleSuitability += 10;
  if (player.subRole === 'Opener') roleSuitability += 5;
  if (player.subRole === 'Finisher' && player.deathSkill >= 85) roleSuitability += 7;
  if (player.primaryRole === 'Bowler' && (player.deathSkill >= 85 || player.powerplaySkill >= 88)) {
    roleSuitability += 7;
  }
  if (player.availability === 'Questionable') roleSuitability -= 8;
  if (player.availability === 'Unavailable' || player.availability === 'Retired / Mentor') {
    roleSuitability -= 40;
  }
  roleSuitability = clamp(roleSuitability, 30, 98);

  // Weighted Selection Score using user-configurable weights
  const totalW =
    weights.recentForm +
    weights.stadiumPerf +
    weights.pitchSuitability +
    weights.overallIPL +
    weights.oppositionMatchup +
    weights.homeAway +
    weights.teamBalance;
  const safeTotal = totalW > 0 ? totalW : 100;

  const weightedSelectionScore = Number(
    (
      (currentForm * weights.recentForm +
        stadiumPerformance * weights.stadiumPerf +
        pitchSuitability * weights.pitchSuitability +
        overallIPL * weights.overallIPL +
        oppositionMatchup * weights.oppositionMatchup +
        homeAway * weights.homeAway +
        roleSuitability * weights.teamBalance) /
      safeTotal
    ).toFixed(1)
  );

  const overall = clamp(
    overallIPL * 0.45 +
      currentForm * 0.22 +
      pitchSuitability * 0.13 +
      stadiumPerformance * 0.1 +
      oppositionMatchup * 0.1,
    55,
    97
  );

  // Dynamic strengths & concerns
  const strengths: string[] = [...player.strengthTags.slice(0, 2)];
  if (player.strongVenues.includes(context.stadiumId)) {
    strengths.push(`Proven record at ${pitchReport.stadium.shortName}`);
  }
  if (player.strongAgainst.includes(opponentId)) {
    strengths.push(`Strong historical matchup vs ${opponentId}`);
  }
  if (pitchSuitability >= 88) {
    strengths.push(`Ideal fit for ${pitchReport.pitchType} pitch conditions`);
  }

  const concerns: string[] = [];
  if (player.availability === 'Questionable') {
    concerns.push(player.availabilityNote ?? 'Fitness / workload monitoring');
  }
  if (pitchReport.dewFactor === 'High' && spinner && player.bowlingAbility < 88) {
    concerns.push('Wet night ball may reduce spin grip');
  }
  if (pitchReport.expectedAssistance === 'Spinners' && player.primaryRole !== 'Bowler' && player.spinPlaySkill < 76) {
    concerns.push('Moderate matchup vs sharp turning spin');
  }
  if (player.isOverseas) {
    concerns.push('Occupies 1 of max 4 overseas XI slots');
  }

  return {
    overall,
    currentForm,
    pitchSuitability,
    stadiumPerformance,
    oppositionMatchup,
    homeAway,
    batting: battingRating,
    bowling: bowlingRating,
    fielding: fieldingRating,
    weightedSelectionScore,
    strengths: Array.from(new Set(strengths)).slice(0, 3),
    concerns: concerns.slice(0, 2),
  };
}
