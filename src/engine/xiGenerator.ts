import {
  GeneratedXIResult,
  MatchContext,
  PitchAnalysisReport,
  Player,
  PlayerRatings,
  SelectedXIPlayer,
  TeamId,
  WeightConfig,
} from '../types';
import { getTeamSquad } from '../data/players';
import { calculatePlayerRatings, DEFAULT_WEIGHTS, isPacer, isSpinner } from './ratingEngine';

interface Candidate {
  player: Player;
  ratings: PlayerRatings;
}

const MAX_OVERSEAS = 4;

function isGenuineBowler(player: Player): boolean {
  return (
    player.primaryRole === 'Bowler' ||
    (player.primaryRole === 'All-Rounder' && player.bowlingAbility >= 62)
  );
}

function getSlotLabel(p: Player, orderIdx: number): string {
  if (orderIdx <= 1) return p.isKeeper ? 'Opener · WK' : 'Opener';
  if (orderIdx === 2) return p.isKeeper ? 'No. 3 · WK' : 'Top-Order';
  if (p.primaryRole === 'All-Rounder') {
    return p.subRole === 'Finisher' ? 'Finisher · AR' : 'All-Rounder';
  }
  if (p.isKeeper) return 'WK · Middle/Finish';
  if (p.subRole === 'Finisher') return 'Finisher';
  if (p.primaryRole === 'Bowler') {
    return isSpinner(p) ? 'Frontline Spin' : p.deathSkill >= 88 ? 'Death Pace' : 'Strike Pace';
  }
  return 'Middle-Order';
}

function sortBattingOrder(players: Candidate[]): Candidate[] {
  const rank = (p: Player): number => {
    if (p.subRole === 'Opener') return 1;
    if (p.subRole === 'Top-Order') return 2;
    if (p.subRole === 'Middle-Order' && p.primaryRole !== 'All-Rounder') return 3;
    if (p.subRole === 'Middle-Order' && p.primaryRole === 'All-Rounder') return 4;
    if (p.subRole === 'Batting AR') return 5;
    if (p.subRole === 'Finisher' && p.primaryRole !== 'All-Rounder') return 6;
    if (p.subRole === 'Finisher' && p.primaryRole === 'All-Rounder') return 6.5;
    if (p.subRole === 'Bowling AR') return 7.5;
    if (p.primaryRole === 'Bowler' && p.battingAbility >= 35) return 8.5;
    if (p.primaryRole === 'Bowler' && isSpinner(p)) return 9.5;
    return 10;
  };
  return [...players].sort((a, b) => {
    const ra = rank(a.player);
    const rb = rank(b.player);
    if (ra !== rb) return ra - rb;
    return b.ratings.batting - a.ratings.batting;
  });
}

function buildFieldPositions(ordered: Candidate[]): GeneratedXIResult['fieldPositions'] {
  // Normalized coordinates inside the oval cricket ground (x: 0-100, y: 0-100)
  // Top half: Batting core & keeper around the pitch; Distributed realistic 11-player formation
  const slots: Array<{ x: number; y: number; zone: string }> = [
    { x: 50, y: 15, zone: 'Wicketkeeper / Long-off' },
    { x: 35, y: 24, zone: 'Cover / Top' },
    { x: 65, y: 24, zone: 'Mid-Wicket / Top' },
    { x: 20, y: 39, zone: 'Point / Circle' },
    { x: 80, y: 39, zone: 'Square Leg / Circle' },
    { x: 30, y: 58, zone: 'Extra Cover' },
    { x: 70, y: 58, zone: 'Mid-On' },
    { x: 18, y: 71, zone: 'Deep Third' },
    { x: 82, y: 71, zone: 'Deep Fine' },
    { x: 38, y: 84, zone: 'Long-Off' },
    { x: 62, y: 84, zone: 'Long-On' },
  ];

  // Put keeper at slot 0, openers/batters high-visibility, bowlers anchoring the bowling attack zones
  const keeperIdx = ordered.findIndex((c) => c.player.isKeeper);
  const arranged = [...ordered];
  if (keeperIdx > 0) {
    const [wk] = arranged.splice(keeperIdx, 1);
    arranged.unshift(wk);
  }

  return arranged.slice(0, 11).map((c, idx) => ({
    playerId: c.player.id,
    x: slots[idx]?.x ?? 50,
    y: slots[idx]?.y ?? 50,
    zone: slots[idx]?.zone ?? 'Fielder',
  }));
}

function buildReason(c: Candidate, pitchReport: PitchAnalysisReport, context: MatchContext): string {
  const { player, ratings } = c;
  if (player.isKeeper && ratings.weightedSelectionScore >= 75) {
    return `Selected for wicketkeeping reliability + ${ratings.batting} batting rating (${player.subRole}).`;
  }
  if (isSpinner(player) && pitchReport.expectedAssistance === 'Spinners') {
    return `Key spin threat on ${pitchReport.pitchType} ${pitchReport.stadium.shortName} surface (${ratings.pitchSuitability} pitch fit).`;
  }
  if (isPacer(player) && pitchReport.expectedAssistance === 'Fast Bowlers') {
    return `Exploits ${pitchReport.pitchType} pace/bounce assistance (${ratings.bowling} bowling rating).`;
  }
  if (player.strongVenues.includes(context.stadiumId)) {
    return `Strong historical edge at ${pitchReport.stadium.shortName} (${ratings.stadiumPerformance} venue rating).`;
  }
  if (player.primaryRole === 'All-Rounder') {
    return `Dual-skill balance adding batting depth & bowling flexibility (${ratings.weightedSelectionScore} score).`;
  }
  return `High weighted score (${ratings.weightedSelectionScore}) driven by ${ratings.currentForm} recent form.`;
}

export function generateBestXI(
  teamId: TeamId,
  context: MatchContext,
  pitchReport: PitchAnalysisReport,
  weights: WeightConfig = DEFAULT_WEIGHTS
): GeneratedXIResult {
  const squad = getTeamSquad(teamId, context.season).filter(
    (p) => p.availability !== 'Unavailable' && p.availability !== 'Retired / Mentor'
  );

  const candidates: Candidate[] = squad
    .map((player) => ({
      player,
      ratings: calculatePlayerRatings(player, context, pitchReport, weights),
    }))
    .sort((a, b) => b.ratings.weightedSelectionScore - a.ratings.weightedSelectionScore);

  const selected: Candidate[] = [];
  const selectedIds = new Set<string>();
  let overseasCount = 0;

  const canAdd = (c: Candidate): boolean => {
    if (selectedIds.has(c.player.id)) return false;
    if (selected.length >= 11) return false;
    if (c.player.isOverseas && overseasCount >= MAX_OVERSEAS) return false;
    return true;
  };

  const add = (c: Candidate | undefined): boolean => {
    if (!c || !canAdd(c)) return false;
    selected.push(c);
    selectedIds.add(c.player.id);
    if (c.player.isOverseas) overseasCount++;
    return true;
  };

  // Phase 1: Mandatory Wicketkeeper (highest weighted WK)
  add(candidates.find((c) => c.player.isKeeper));

  // Phase 2: Lock top 2 openers (or 1 opener + 1 top-order if WK already opens)
  const existingOpeners = selected.filter((c) => c.player.subRole === 'Opener').length;
  for (let i = existingOpeners; i < 2; i++) {
    const nextOpener = candidates.find(
      (c) => (c.player.subRole === 'Opener' || c.player.subRole === 'Top-Order') && canAdd(c)
    );
    add(nextOpener);
  }

  // Phase 3: Lock captain if top-tier & available
  const captain = candidates.find((c) =>
    context.season === '2027' ? c.player.isCaptain2027 : c.player.isCaptain2026
  );
  if (captain && canAdd(captain)) add(captain);

  // Phase 4: Guarantee pitch-calibrated bowling core (pace + spin targets)
  const targetSpinners = pitchReport.expectedAssistance === 'Spinners' ? 2 : pitchReport.expectedAssistance === 'Fast Bowlers' ? 1 : 2;
  const targetPacers = pitchReport.expectedAssistance === 'Spinners' ? 2 : pitchReport.expectedAssistance === 'Fast Bowlers' ? 3 : 3;

  const countSpin = () =>
    selected.filter((c) => isSpinner(c.player) && isGenuineBowler(c.player)).length;
  const countPace = () =>
    selected.filter((c) => isPacer(c.player) && isGenuineBowler(c.player)).length;

  while (countSpin() < targetSpinners) {
    const sp = candidates.find(
      (c) => isSpinner(c.player) && isGenuineBowler(c.player) && canAdd(c)
    );
    if (!sp) break;
    add(sp);
  }

  while (countPace() < targetPacers) {
    const pc = candidates.find(
      (c) => isPacer(c.player) && isGenuineBowler(c.player) && canAdd(c)
    );
    if (!pc) break;
    add(pc);
  }

  // Phase 5: Ensure at least 1 Finisher / Middle-Order stability
  if (!selected.some((c) => c.player.subRole === 'Finisher')) {
    add(candidates.find((c) => c.player.subRole === 'Finisher' && canAdd(c)));
  }

  // Phase 6: Ensure at least 5 genuine bowling options
  while (selected.filter((c) => isGenuineBowler(c.player)).length < 5 && selected.length < 11) {
    const b = candidates.find((c) => isGenuineBowler(c.player) && canAdd(c));
    if (!b) break;
    add(b);
  }

  // Phase 7: Fill remaining slots by highest weighted balance score
  while (selected.length < 11) {
    const next = candidates.find((c) => canAdd(c));
    if (!next) break;
    add(next);
  }

  // Sort batting order cleanly
  const ordered = sortBattingOrder(selected);
  const bench = candidates.filter((c) => !selectedIds.has(c.player.id));

  // Choose top 3 Impact Sub candidates (at most 1 overseas allowed if OS < 4, otherwise Indian priority)
  const impactOptions = bench
    .filter((b) => (overseasCount >= MAX_OVERSEAS ? !b.player.isOverseas : true))
    .slice(0, 3);

  const xi: SelectedXIPlayer[] = ordered.map((c, idx) => ({
    player: c.player,
    ratings: c.ratings,
    slotLabel: getSlotLabel(c.player, idx),
    battingOrder: idx + 1,
    reason: buildReason(c, pitchReport, context),
  }));

  return summarizeXI(teamId, xi, bench, impactOptions, pitchReport);
}

export function summarizeXI(
  teamId: TeamId,
  xi: SelectedXIPlayer[],
  bench: Array<{ player: Player; ratings: PlayerRatings }>,
  impactOptions: Array<{ player: Player; ratings: PlayerRatings }>,
  pitchReport: PitchAnalysisReport
): GeneratedXIResult {
  const overseasCount = xi.filter((x) => x.player.isOverseas).length;
  const keeperCount = xi.filter((x) => x.player.isKeeper).length;
  const bowlingOptionsCount = xi.filter((x) => isGenuineBowler(x.player)).length;
  const paceCount = xi.filter((x) => isPacer(x.player) && isGenuineBowler(x.player)).length;
  const spinCount = xi.filter((x) => isSpinner(x.player) && isGenuineBowler(x.player)).length;
  const allRounderCount = xi.filter((x) => x.player.primaryRole === 'All-Rounder').length;

  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : 0;

  const battersList = xi.slice(0, 7).map((x) => x.ratings.batting);
  const bowlersList = xi
    .filter((x) => isGenuineBowler(x.player))
    .map((x) => x.ratings.bowling);

  const battingRating = avg(battersList);
  const bowlingRating = avg(bowlersList);

  let balancePenalty = 0;
  const warnings: string[] = [];
  if (overseasCount > MAX_OVERSEAS) {
    balancePenalty += 18;
    warnings.push(`Exceeds IPL limit: ${overseasCount}/4 overseas players selected.`);
  }
  if (keeperCount < 1) {
    balancePenalty += 15;
    warnings.push('No specialist wicketkeeper selected in the Playing XI.');
  }
  if (bowlingOptionsCount < 5) {
    balancePenalty += 12;
    warnings.push(`Only ${bowlingOptionsCount} genuine bowling options — short of the 5-bowler requirement.`);
  }
  if (spinCount === 0) {
    balancePenalty += 6;
    warnings.push('No genuine spinner selected — vulnerable in overs 7–15.');
  }
  if (paceCount < 2) {
    balancePenalty += 8;
    warnings.push('Fewer than 2 pace bowlers — risky during Powerplay & death overs.');
  }

  const balanceRating = Math.max(
    45,
    Math.min(
      98,
      Math.round(
        82 +
          (allRounderCount >= 2 ? 6 : 0) +
          (bowlingOptionsCount >= 6 ? 6 : 0) +
          (keeperCount >= 1 && overseasCount <= 4 ? 4 : 0) -
          balancePenalty
      )
    )
  );

  const teamOverallRating = Math.round(
    avg(xi.map((x) => x.ratings.overall)) * 0.65 + balanceRating * 0.35
  );

  const tacticalSummary: string[] = [
    `${paceCount} pace + ${spinCount} spin options (${bowlingOptionsCount} total bowling options) tailored for ${pitchReport.pitchType} ${pitchReport.stadium.shortName} track.`,
    `Top 7 average batting index: ${battingRating}/100 · Genuine bowling unit: ${bowlingRating}/100.`,
    `Overseas slots used: ${overseasCount}/4 (${4 - overseasCount} spare for Impact Sub flexibility).`,
  ];

  const fieldPositions = buildFieldPositions(
    xi.map((x) => ({ player: x.player, ratings: x.ratings }))
  );

  return {
    teamId,
    xi,
    bench,
    impactOptions,
    overseasCount,
    keeperCount,
    bowlingOptionsCount,
    paceCount,
    spinCount,
    allRounderCount,
    teamOverallRating,
    battingRating,
    bowlingRating,
    balanceRating,
    tacticalSummary,
    warnings,
    fieldPositions,
  };
}
