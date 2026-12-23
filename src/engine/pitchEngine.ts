import { PitchAnalysisReport, PitchType, Stadium, TimeOfDay } from '../types';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function analyzePitch(
  stadium: Stadium,
  pitchType: PitchType,
  timeOfDay: TimeOfDay,
  humidityOverride?: number,
  dewOverride: 'Auto' | 'High' | 'Moderate' | 'Low' = 'Auto'
): PitchAnalysisReport {
  let pace = stadium.paceAssist;
  let spin = stadium.spinAssist;
  let bat = stadium.battingFriendliness;
  let bounce = stadium.bounceRating;
  let par1 = stadium.avgFirstInnings;
  let par2 = stadium.avgSecondInnings;

  const characteristics: string[] = [];
  const selectionAdvice: string[] = [];

  // Pitch type adjustments
  switch (pitchType) {
    case 'Turning':
      spin += 22;
      pace -= 12;
      bat -= 10;
      bounce -= 8;
      par1 -= 12;
      par2 -= 18;
      characteristics.push('Sharp grip & turn expected across middle overs (7–15).');
      characteristics.push('Sweepers and strong footwork vs spin heavily rewarded.');
      selectionAdvice.push('Deploy at least 2 frontline spinners plus a finger-spinning all-rounder.');
      selectionAdvice.push('Prioritize cutters and back-of-the-hand slower balls over pure express pace.');
      break;
    case 'Dry':
      spin += 15;
      pace -= 6;
      bat -= 5;
      bounce -= 6;
      par1 -= 8;
      par2 -= 13;
      characteristics.push('Abrasive dry surface accelerates ball wear and reverse/off-cutters.');
      characteristics.push('Variable low bounce possible after overs 12–14.');
      selectionAdvice.push('Back spin-hitting middle-order batters and death-over cutter specialists.');
      selectionAdvice.push('Winning the toss strongly favors batting first unless heavy dew sets in.');
      break;
    case 'Slow':
      spin += 16;
      pace -= 4;
      bat -= 12;
      bounce -= 12;
      par1 -= 14;
      par2 -= 16;
      characteristics.push('Two-paced hold in the deck makes hitting through the line risky.');
      characteristics.push('Hard length slower deliveries generate high false-shot rates.');
      selectionAdvice.push('Value strike-rotators, gap-finders, and death specialists with slower-ball craft.');
      selectionAdvice.push('All-rounders who bowl pace-off overs hold outsized match value.');
      break;
    case 'Green':
      pace += 22;
      spin -= 16;
      bat -= 8;
      bounce += 10;
      par1 -= 6;
      par2 -= 2;
      characteristics.push('Live grass cover creates lateral seam movement in the Powerplay.');
      characteristics.push('Early top-order wickets decide game tempo inside overs 1–6.');
      selectionAdvice.push('Field 3+ quality fast bowlers including an elite new-ball swing specialist.');
      selectionAdvice.push('Prioritize technically assured top-order openers against moving deliveries.');
      break;
    case 'Bouncy':
      pace += 14;
      spin -= 10;
      bat += 6;
      bounce += 18;
      par1 += 6;
      par2 += 4;
      characteristics.push('True steep bounce offers exciting ball-on-bat carry and crisp timing.');
      characteristics.push('Pull and cut shot specialists thrive; hit-the-deck pacers gain reward.');
      selectionAdvice.push('Balance express/hit-the-deck quicks with fearless back-foot batters.');
      selectionAdvice.push('Extra wrist-spinner still useful if square boundaries are large.');
      break;
    case 'Flat Batting':
      pace -= 8;
      spin -= 12;
      bat += 16;
      bounce += 4;
      par1 += 18;
      par2 += 16;
      characteristics.push('True, high-scoring track with minimal lateral deviation.');
      characteristics.push('200+ totals are par; boundary-hitting firepower dominates.');
      selectionAdvice.push('Load batting depth down to No. 8 and back death-over yorker specialists.');
      selectionAdvice.push('Favor attacking wicket-taking wrist-spin over defensive dart spinners.');
      break;
    case 'Balanced':
    default:
      characteristics.push('Classic sporting T20 surface offering fair contests across phases.');
      characteristics.push('First 3 overs assist seamers; overs 7–15 reward spin discipline.');
      selectionAdvice.push('Maintain balanced 3-pace + 2-spin core with flexible all-round depth.');
      break;
  }

  // Soil adjustment context
  if (stadium.soilType === 'Black Soil') {
    spin += 5;
    bounce -= 4;
    characteristics.push(`${stadium.soilType}: Clay density holds moisture early and slows down noticeably in second innings.`);
  } else if (stadium.soilType === 'Red Soil') {
    pace += 5;
    bounce += 7;
    bat += 3;
    characteristics.push(`${stadium.soilType}: Crisp firmness promotes true carry, bounce, and quicker outfield value.`);
  } else {
    characteristics.push(`${stadium.soilType}: Venue rotates between fresh red strips and worn black strips — confirm toss report.`);
  }

  // Dew & Day/Night effects
  const humidity = humidityOverride ?? stadium.weatherBaseline.humidityPct;
  let dewPct = stadium.dewLikelihood;
  if (timeOfDay === 'Day') {
    dewPct = clamp(dewPct * 0.15, 5, 22);
    spin += 8;
    bat -= 4;
    par2 -= 6;
    characteristics.push('Afternoon heat dries the pitch faster — minimal dew and extra grip late.');
  } else if (timeOfDay === 'Night') {
    dewPct = clamp(dewPct + (humidity - 55) * 0.55, 20, 95);
    par2 += Math.round(dewPct * 0.08);
    if (dewPct >= 68) {
      spin -= 10;
      bat += 6;
      characteristics.push('High night-time dew expected — wet ball hampers spinner grip & sharpens chase advantage.');
      selectionAdvice.push('Prefer chasing if winning the toss; include seamers who execute wet-ball yorkers.');
    }
  } else {
    dewPct = clamp(dewPct * 0.72 + (humidity - 55) * 0.35, 18, 82);
  }

  if (dewOverride === 'High') {
    dewPct = 88;
    spin -= 11;
    bat += 6;
  } else if (dewOverride === 'Moderate') {
    dewPct = 56;
  } else if (dewOverride === 'Low') {
    dewPct = 18;
    spin += 6;
  }

  const dewFactor: PitchAnalysisReport['dewFactor'] =
    dewPct >= 68 ? 'High' : dewPct >= 40 ? 'Moderate' : 'Low';

  const paceAssistScore = clamp(pace, 18, 96);
  const spinAssistScore = clamp(spin, 18, 96);
  const battingScore = clamp(bat, 32, 98);
  const bounceScore = clamp(bounce, 25, 96);

  const projectedParFirst = clamp(par1, 138, 225);
  const projectedParSecond = clamp(par2, 130, 218);

  let expectedAssistance: PitchAnalysisReport['expectedAssistance'] = 'Balanced (Seam & Spin)';
  if (spinAssistScore - paceAssistScore >= 16) expectedAssistance = 'Spinners';
  else if (paceAssistScore - spinAssistScore >= 16) expectedAssistance = 'Fast Bowlers';
  else if (battingScore >= 82 && paceAssistScore < 72 && spinAssistScore < 70) expectedAssistance = 'Batters';

  const battingDifficulty: PitchAnalysisReport['battingDifficulty'] =
    battingScore >= 82
      ? 'Easy'
      : battingScore >= 66
      ? 'Moderate'
      : battingScore >= 52
      ? 'Challenging'
      : 'High Variance';

  let recommendedToss: PitchAnalysisReport['recommendedToss'] = 'Toss Neutral';
  if (dewFactor === 'High' || stadium.chaseWinPct >= 56) {
    recommendedToss = 'Bowl First (Chase)';
  } else if (
    pitchType === 'Turning' || pitchType === 'Slow' || pitchType === 'Dry'
  ) {
    recommendedToss = 'Bat First (Defend)';
  }

  // Suggested XI composition split
  let suggestedSplit = { batters: 4, allRounders: 2, pacers: 3, spinners: 2 };
  if (expectedAssistance === 'Spinners') {
    suggestedSplit = { batters: 4, allRounders: 2, pacers: 2, spinners: 3 };
  } else if (expectedAssistance === 'Fast Bowlers') {
    suggestedSplit = { batters: 4, allRounders: 2, pacers: 4, spinners: 1 };
  } else if (expectedAssistance === 'Batters') {
    suggestedSplit = { batters: 5, allRounders: 2, pacers: 3, spinners: 1 };
  }

  const baseConfidence = stadium.matchesHosted >= 40 ? 84 : stadium.matchesHosted >= 20 ? 74 : 62;
  const matchDefaultBonus = pitchType === stadium.defaultPitch ? 8 : -5;
  const confidencePct = clamp(baseConfidence + matchDefaultBonus, 54, 93);

  return {
    stadium,
    pitchType,
    timeOfDay,
    dewFactor,
    dewPct,
    expectedAssistance,
    battingDifficulty,
    paceAssistScore,
    spinAssistScore,
    battingScore,
    bounceScore,
    projectedParFirst,
    projectedParSecond,
    recommendedToss,
    suggestedSplit,
    confidencePct,
    characteristics,
    selectionAdvice,
    dataExplanation: `Derived from ${stadium.matchesHosted} IPL matches at ${stadium.name} (${stadium.soilType}, avg pace wkts ${stadium.avgWicketsPace} vs spin wkts ${stadium.avgWicketsSpin}, chase win ${stadium.chaseWinPct}%), adjusted for selected '${pitchType}' surface & ${timeOfDay} dew dynamics (${dewPct}%).`,
  };
}
