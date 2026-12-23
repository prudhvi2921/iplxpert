import { Player, SeasonId, TeamId } from '../types';
import { PLAYERS_GROUP_A } from './playersGroupA';
import { PLAYERS_GROUP_B } from './playersGroupB';

export const PLAYERS: Player[] = [...PLAYERS_GROUP_A, ...PLAYERS_GROUP_B];

export const PLAYER_MAP: Record<string, Player> = Object.fromEntries(
  PLAYERS.map((p) => [p.id, p])
);

export function getPlayerTeam(player: Player, season: SeasonId): TeamId {
  return season === '2027' ? player.team2027 : player.team2026;
}

export function getTeamSquad(teamId: TeamId, season: SeasonId): Player[] {
  return PLAYERS.filter((p) => {
    const team = getPlayerTeam(p, season);
    if (team !== teamId) return false;
    // Hide retired players in 2027 unless viewing database
    if (season === '2027' && p.id === 'ms-dhoni') return false;
    // Travis Head released ahead of 2027
    if (season === '2027' && p.id === 'travis-head') return false;
    return true;
  });
}

export function getAllSquadPlayersForDb(teamId: TeamId, season: SeasonId): Player[] {
  return PLAYERS.filter((p) => getPlayerTeam(p, season) === teamId);
}
