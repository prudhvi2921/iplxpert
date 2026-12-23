import { createServer } from 'vite';
import assert from 'node:assert/strict';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { generateBestXI } = await server.ssrLoadModule('/src/engine/xiGenerator.ts');
  const { analyzePitch } = await server.ssrLoadModule('/src/engine/pitchEngine.ts');
  const { TEAM_LIST } = await server.ssrLoadModule('/src/data/teams.ts');
  const { STADIUMS } = await server.ssrLoadModule('/src/data/stadiums.ts');
  let cases = 0;
  for (const season of ['2026','2027']) for (const team of TEAM_LIST) for (const stadium of STADIUMS) {
    for (const pitchType of ['Dry','Green','Flat Batting','Slow','Turning','Bouncy','Balanced']) {
      const context = { season, matchLabel: 'Engine test', team1Id: team.id, team2Id: team.id === 'RCB' ? 'GT' : 'RCB', stadiumId: stadium.id, homeTeamId: 'neutral', pitchType, matchFormat: 'T20 (IPL)', timeOfDay: 'Night' };
      const report = analyzePitch(stadium, pitchType, 'Night');
      const result = generateBestXI(team.id, context, report);
      assert.equal(new Set(result.xi.map(x => x.player.id)).size, result.xi.length);
      assert.ok(result.xi.length <= 11);
      assert.ok(result.overseasCount <= 4);
      assert.ok(Number.isFinite(result.teamOverallRating));
      cases++;
    }
  }
  console.log('Passed ' + cases + ' team, season and pitch combinations.');
} finally { await server.close(); }
