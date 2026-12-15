import { describe, expect, it } from 'vitest';
import { DeathTypeCategoryCode, DeathTypeCode } from '../../../src/utils/datasyncExport.js';
import { computeDeathStatistics } from './compute-death-stats.js';

describe('GUARD deaths', () => {
  it('counts guard kills and assigns them to the villager camp', () => {
    const game = {
      Id: 'game',
      PlayerStats: [
        { ID: 'guard-id', Username: 'Garde', MainRoleInitial: 'Villageois Élite', MainRoleChanges: [], Power: 'Garde' },
        { ID: 'victim-id', Username: 'Victim', MainRoleInitial: 'Loup', MainRoleChanges: [], Power: null, DeathType: 'GUARD', DeathTiming: 'J1', KillerName: 'Garde' },
      ],
    };

    expect(DeathTypeCode.GUARD).toBe('GUARD');
    expect(DeathTypeCategoryCode.ROLE_KILLS).toContain('GUARD');
    const stats = computeDeathStatistics(Array(5).fill(game));
    expect(stats.killerStats).toMatchObject([{ killerId: 'guard-id', kills: 5, killsByDeathType: { GUARD: 5 } }]);
    expect(stats.playerDeathStats).toMatchObject([{ player: 'victim-id', deathsByType: { GUARD: 5 } }]);
    expect(stats.campKillRates.find(player => player.player === 'guard-id')).toMatchObject({
      killRateVillageois: 1,
      killRateSolo: null,
    });
  });
});
