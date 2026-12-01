import type { GameLogEntry, PlayerStat } from '../useCombinedRawData';
import { getPlayerCampFromRole } from '../../utils/datasyncExport';
import { CHART_LIMITS, MIN_GAMES_DEFAULTS } from '../../config/chartConstants';

/**
 * Parse death timing string to extract day number
 * @param deathTiming - Death timing string like "J3", "N2", "M1"
 * @returns Day number or null if parsing fails
 */
function parseDeathTimingDay(deathTiming: string | null): number | null {
  if (!deathTiming || deathTiming.trim() === '') {
    return null;
  }

  const trimmed = deathTiming.trim();
  const dayNumberStr = trimmed.slice(1);
  const dayNumber = parseInt(dayNumberStr, 10);

  if (isNaN(dayNumber) || dayNumber < 1) {
    return null;
  }

  return dayNumber;
}

/**
 * Parse a game version string (e.g. "0.201", "0.98") into its integer build number.
 * Cannot use parseFloat: "0.98" (build 98) would incorrectly compare as greater than "0.201" (build 201).
 */
function parseVersionNumber(version: string | null | undefined): number | null {
  if (!version) return null;
  const match = version.match(/^0\.(\d+)$/);
  if (!match) return null;
  return parseInt(match[1], 10);
}

function getValidTimeAliveGameRange(game: GameLogEntry): { gameStart: number; gameDuration: number } | null {
  const versionNumber = parseVersionNumber(game.Version);
  if (versionNumber === null || versionNumber < 201) {
    return null;
  }

  const gameStart = new Date(game.StartDate).getTime();
  const gameEnd = new Date(game.EndDate).getTime();
  const gameDuration = gameEnd - gameStart;

  if (!Number.isFinite(gameStart) || !Number.isFinite(gameEnd) || !Number.isFinite(gameDuration) || gameDuration <= 0) {
    return null;
  }

  return { gameStart, gameDuration };
}

function getAliveDurationInGame(
  gameRange: { gameStart: number; gameDuration: number },
  deathDate: string | null
): number {
  if (!deathDate) {
    return gameRange.gameDuration;
  }

  const deathTime = new Date(deathDate).getTime();
  if (!Number.isFinite(deathTime)) {
    return gameRange.gameDuration;
  }

  return Math.max(0, Math.min(deathTime - gameRange.gameStart, gameRange.gameDuration));
}

export function getPlayerTimeAliveDurations(
  game: GameLogEntry,
  player: PlayerStat
): { aliveDuration: number; gameDuration: number } | null {
  const gameRange = getValidTimeAliveGameRange(game);
  if (!gameRange) {
    return null;
  }

  return {
    aliveDuration: getAliveDurationInGame(gameRange, player.DeathDateIrl),
    gameDuration: gameRange.gameDuration
  };
}

/**
 * Player survival statistics for a specific day
 */
export interface PlayerSurvivalStats {
  playerName: string;
  totalGames: number; // Total games played by this player
  survivalsByDay: Record<number, number>; // Day number -> number of times survived to that day
  survivalRatesByDay: Record<number, number>; // Day number -> survival rate percentage for that day
  gamesPlayedByDay: Record<number, number>; // Day number -> number of games that reached that day
}

/**
 * Comprehensive survival statistics
 */
export interface SurvivalStatistics {
  totalGames: number;
  totalPlayersAnalyzed: number;
  playerSurvivalStats: PlayerSurvivalStats[];
  dayStats: Array<{
    dayNumber: number;
    totalGamesReachingDay: number;
    totalPlayersOnDay: number;
    averageSurvivalRate: number;
  }>;
}

/**
 * Calculate survival statistics by day for all players
 */
export function computeSurvivalStatistics(gameData: GameLogEntry[], campFilter?: string): SurvivalStatistics | null {
  if (gameData.length === 0) {
    return null;
  }

  // Track player survival data
  const playerSurvivalMap: Record<string, PlayerSurvivalStats> = {};
  
  // Track overall day statistics
  const dayStatsMap: Record<number, {
    gamesReachingDay: number;
    playersOnDay: number;
    survivorsOnDay: number;
  }> = {};

  gameData.forEach(game => {
    // Determine the maximum day reached in this game (from EndTiming)
    let maxDayInGame = 1; // Default to day 1
    if (game.EndTiming) {
      const gameEndDay = parseDeathTimingDay(game.EndTiming);
      if (gameEndDay) {
        maxDayInGame = gameEndDay;
      }
    }

    // Process each player in the game
    game.PlayerStats.forEach(player => {
      // Apply camp filter if specified
      if (campFilter && campFilter !== 'Tous les camps') {
        const playerCamp = getPlayerCampFromRole(player.MainRoleInitial, {
          regroupLovers: true,
          regroupVillagers: true,
          regroupWolfSubRoles: false
        });
        
        if (playerCamp !== campFilter) {
          return; // Skip this player if not in selected camp
        }
      }

      const playerName = player.Username;
      
      // Initialize player stats if not exists
      if (!playerSurvivalMap[playerName]) {
        playerSurvivalMap[playerName] = {
          playerName,
          totalGames: 0,
          survivalsByDay: {},
          survivalRatesByDay: {},
          gamesPlayedByDay: {}
        };
      }

      const playerStats = playerSurvivalMap[playerName];
      playerStats.totalGames++;

      // Determine the day this player died (or survived)
      let playerDeathDay: number | null = null;
      if (player.DeathTiming) {
        playerDeathDay = parseDeathTimingDay(player.DeathTiming);
      }

      // For each day from 1 to maxDayInGame, check if player survived
      for (let day = 1; day <= maxDayInGame; day++) {
        // Initialize day tracking
        if (!playerStats.gamesPlayedByDay[day]) {
          playerStats.gamesPlayedByDay[day] = 0;
          playerStats.survivalsByDay[day] = 0;
        }
        
        if (!dayStatsMap[day]) {
          dayStatsMap[day] = {
            gamesReachingDay: 0,
            playersOnDay: 0,
            survivorsOnDay: 0
          };
        }

        // This player participated in a game that reached this day
        playerStats.gamesPlayedByDay[day]++;
        dayStatsMap[day].playersOnDay++;

        // Check if player survived to this day
        // Player survived if they either:
        // 1. Never died (playerDeathDay is null)
        // 2. Died on a day AFTER this day (playerDeathDay > day)
        const survivedToDay = !playerDeathDay || playerDeathDay > day;
        
        if (survivedToDay) {
          playerStats.survivalsByDay[day]++;
          dayStatsMap[day].survivorsOnDay++;
        }
      }

      // Track games reaching each day (only count once per game)
      for (let day = 1; day <= maxDayInGame; day++) {
        // We need to be careful not to double-count games
        // We'll count this in the day stats processing below
      }
    });

    // Count games reaching each day (once per game)
    for (let day = 1; day <= maxDayInGame; day++) {
      if (!dayStatsMap[day]) {
        dayStatsMap[day] = {
          gamesReachingDay: 0,
          playersOnDay: 0,
          survivorsOnDay: 0
        };
      }
      dayStatsMap[day].gamesReachingDay++;
    }
  });

  // Calculate survival rates for each player
  Object.values(playerSurvivalMap).forEach(playerStats => {
    Object.keys(playerStats.gamesPlayedByDay).forEach(dayStr => {
      const day = parseInt(dayStr);
      const gamesPlayedOnDay = playerStats.gamesPlayedByDay[day];
      const survivalsOnDay = playerStats.survivalsByDay[day];
      
      if (gamesPlayedOnDay > 0) {
        playerStats.survivalRatesByDay[day] = (survivalsOnDay / gamesPlayedOnDay) * 100;
      } else {
        playerStats.survivalRatesByDay[day] = 0;
      }
    });
  });

  // Convert to arrays and calculate overall day statistics
  const playerSurvivalStats = Object.values(playerSurvivalMap)
    .filter(player => player.totalGames > 0)
    .sort((a, b) => b.totalGames - a.totalGames);

  const dayStats = Object.entries(dayStatsMap)
    .map(([dayStr, stats]) => ({
      dayNumber: parseInt(dayStr),
      totalGamesReachingDay: stats.gamesReachingDay,
      totalPlayersOnDay: stats.playersOnDay,
      averageSurvivalRate: stats.playersOnDay > 0 ? (stats.survivorsOnDay / stats.playersOnDay) * 100 : 0
    }))
    .sort((a, b) => a.dayNumber - b.dayNumber);

  return {
    totalGames: gameData.length,
    totalPlayersAnalyzed: playerSurvivalStats.length,
    playerSurvivalStats,
    dayStats
  };
}

/**
 * Get players with highest survival rate for a specific day
 * @param survivalStats - Survival statistics data
 * @param dayNumber - Day number to analyze
 * @param minGames - Minimum number of total games required
 * @returns Array of players sorted by survival rate (highest first)
 */
export function getTopSurvivorsForDay(
  survivalStats: SurvivalStatistics,
  dayNumber: number,
  minGames: number = MIN_GAMES_DEFAULTS.MEDIUM
): Array<{
  playerName: string;
  survivalRate: number;
  gamesPlayed: number;
  timesReachedDay: number;
  timesSurvivedDay: number;
}> {
  return survivalStats.playerSurvivalStats
    .filter(player => 
      player.totalGames >= minGames && 
      (player.gamesPlayedByDay[dayNumber] || 0) > 0
    )
    .map(player => ({
      playerName: player.playerName,
      survivalRate: player.survivalRatesByDay[dayNumber] || 0,
      gamesPlayed: player.totalGames,
      timesReachedDay: player.gamesPlayedByDay[dayNumber] || 0,
      timesSurvivedDay: player.survivalsByDay[dayNumber] || 0
    }))
    .sort((a, b) => b.survivalRate - a.survivalRate)
    .slice(0, CHART_LIMITS.TOP_15);
}

/**
 * Get players with lowest survival rate for a specific day
 * @param survivalStats - Survival statistics data
 * @param dayNumber - Day number to analyze
 * @param minGames - Minimum number of total games required
 * @returns Array of players sorted by survival rate (lowest first)
 */
export function getWorstSurvivorsForDay(
  survivalStats: SurvivalStatistics,
  dayNumber: number,
  minGames: number = MIN_GAMES_DEFAULTS.MEDIUM
): Array<{
  playerName: string;
  survivalRate: number;
  gamesPlayed: number;
  timesReachedDay: number;
  timesSurvivedDay: number;
}> {
  return survivalStats.playerSurvivalStats
    .filter(player => 
      player.totalGames >= minGames && 
      (player.gamesPlayedByDay[dayNumber] || 0) > 0
    )
    .map(player => ({
      playerName: player.playerName,
      survivalRate: player.survivalRatesByDay[dayNumber] || 0,
      gamesPlayed: player.totalGames,
      timesReachedDay: player.gamesPlayedByDay[dayNumber] || 0,
      timesSurvivedDay: player.survivalsByDay[dayNumber] || 0
    }))
    .sort((a, b) => a.survivalRate - b.survivalRate)
    .slice(0, CHART_LIMITS.TOP_15);
}

/**
 * Per-player average percentage of game time spent alive
 */
export interface PlayerTimeAliveStats {
  playerName: string;
  gamesAnalyzed: number; // Number of games with valid dates used to compute the average
  averagePercentageAlive: number;
}

export interface TimeAliveStatistics {
  totalGamesAnalyzed: number; // Number of games with valid Start/End dates
  playerTimeAliveStats: PlayerTimeAliveStats[];
}

/**
 * Calculate, for each player, the average percentage of a game's real-time duration
 * they were alive, based on GameLogEntry.StartDate/EndDate and PlayerStat.DeathDateIrl.
 * Games with missing/invalid Start or End dates are skipped.
 */
export function computeTimeAliveStatistics(gameData: GameLogEntry[], campFilter?: string): TimeAliveStatistics | null {
  if (gameData.length === 0) {
    return null;
  }

  const playerMap: Record<string, { playerName: string; totalPercentage: number; gamesAnalyzed: number }> = {};
  let totalGamesAnalyzed = 0;

  gameData.forEach(game => {
    const gameRange = getValidTimeAliveGameRange(game);
    if (!gameRange) {
      return; // Skip games with invalid or missing dates
    }

    let gameCounted = false;

    game.PlayerStats.forEach(player => {
      if (campFilter && campFilter !== 'Tous les camps') {
        const playerCamp = getPlayerCampFromRole(player.MainRoleInitial, {
          regroupLovers: true,
          regroupVillagers: true,
          regroupWolfSubRoles: false
        });

        if (playerCamp !== campFilter) {
          return; // Skip this player if not in selected camp
        }
      }

      const aliveDuration = getAliveDurationInGame(gameRange, player.DeathDateIrl);

      const percentageAlive = (aliveDuration / gameRange.gameDuration) * 100;
      const playerName = player.Username;

      if (!playerMap[playerName]) {
        playerMap[playerName] = { playerName, totalPercentage: 0, gamesAnalyzed: 0 };
      }
      playerMap[playerName].totalPercentage += percentageAlive;
      playerMap[playerName].gamesAnalyzed++;
      gameCounted = true;
    });

    if (gameCounted) {
      totalGamesAnalyzed++;
    }
  });

  const playerTimeAliveStats = Object.values(playerMap)
    .filter(player => player.gamesAnalyzed > 0)
    .map(player => ({
      playerName: player.playerName,
      gamesAnalyzed: player.gamesAnalyzed,
      averagePercentageAlive: player.totalPercentage / player.gamesAnalyzed
    }));

  return {
    totalGamesAnalyzed,
    playerTimeAliveStats
  };
}

/**
 * Get players with the highest average percentage of time alive
 */
export function getTopTimeAliveStats(
  timeAliveStats: TimeAliveStatistics,
  minGames: number = MIN_GAMES_DEFAULTS.MEDIUM
): PlayerTimeAliveStats[] {
  return timeAliveStats.playerTimeAliveStats
    .filter(player => player.gamesAnalyzed >= minGames)
    .sort((a, b) => b.averagePercentageAlive - a.averagePercentageAlive)
    .slice(0, CHART_LIMITS.TOP_15);
}

/**
 * Get players with the lowest average percentage of time alive
 */
export function getWorstTimeAliveStats(
  timeAliveStats: TimeAliveStatistics,
  minGames: number = MIN_GAMES_DEFAULTS.MEDIUM
): PlayerTimeAliveStats[] {
  return timeAliveStats.playerTimeAliveStats
    .filter(player => player.gamesAnalyzed >= minGames)
    .sort((a, b) => a.averagePercentageAlive - b.averagePercentageAlive)
    .slice(0, CHART_LIMITS.TOP_15);
}