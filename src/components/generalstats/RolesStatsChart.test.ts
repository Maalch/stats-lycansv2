import { computeAllPlayersRoleStats } from './RolesStatsChart';
import type { GameLogEntry, PlayerStat } from '../../hooks/useCombinedRawData';

function makePlayer(overrides: Partial<PlayerStat> = {}): PlayerStat {
  return {
    Username: 'Player',
    MainRoleInitial: 'Villageois',
    MainRoleChanges: [],
    Power: 'Chasseur',
    SecondaryRole: 'Acolyte',
    DeathDateIrl: null,
    DeathTiming: null,
    DeathPosition: null,
    DeathType: null,
    KillerName: null,
    Victorious: false,
    Votes: [],
    SecondsTalkedOutsideMeeting: 0,
    SecondsTalkedDuringMeeting: 0,
    ...overrides
  };
}

function makeGame(
  id: string,
  startDate: string,
  endDate: string,
  version: string,
  playerStats: PlayerStat[]
): GameLogEntry {
  return {
    Id: id,
    DisplayedId: id,
    StartDate: startDate,
    EndDate: endDate,
    MapName: 'Village',
    HarvestGoal: 0,
    HarvestDone: 0,
    EndTiming: null,
    Version: version,
    Modded: true,
    Clips: [],
    LegacyData: null,
    PlayerStats: playerStats,
    GameEvents: []
  };
}

describe('computeAllPlayersRoleStats', () => {
  it('calculates survival from cumulative alive time and played time for each role', () => {
    const stats = computeAllPlayersRoleStats([
      makeGame(
        '1',
        '2025-01-01T10:00:00Z',
        '2025-01-01T10:10:00Z',
        '0.201',
        [
          makePlayer({ Username: 'Early death', DeathDateIrl: '2025-01-01T10:02:30Z' }),
          makePlayer({ Username: 'Survivor' })
        ]
      ),
      makeGame(
        '2',
        '2025-01-01T11:00:00Z',
        '2025-01-01T11:05:00Z',
        '0.201',
        [makePlayer({ Username: 'Halfway death', DeathDateIrl: '2025-01-01T11:02:30Z' })]
      ),
      makeGame(
        '3',
        '2025-01-01T12:00:00Z',
        '2025-01-01T12:05:00Z',
        '0.200',
        [makePlayer({ Username: 'Unsupported version', DeathDateIrl: '2025-01-01T12:00:00Z' })]
      )
    ]);

    expect(stats?.villageoisPowers.find(role => role.name === 'Chasseur')?.survivalRate).toBe(60);
    expect(stats?.secondaryRoles.find(role => role.name === 'Acolyte')?.survivalRate).toBe(60);
  });

  it('marks survival unavailable when the role has no supported time-alive data', () => {
    const stats = computeAllPlayersRoleStats([
      makeGame(
        '1',
        '2025-01-01T10:00:00Z',
        '2025-01-01T10:05:00Z',
        '0.200',
        [makePlayer()]
      )
    ]);

    expect(stats?.villageoisPowers.find(role => role.name === 'Chasseur')?.survivalRate).toBeNull();
  });
});
