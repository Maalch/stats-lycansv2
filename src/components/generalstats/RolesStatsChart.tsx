import { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Rectangle } from 'recharts';
import { usePlayerStatsBase } from '../../hooks/utils/baseStatsHook';
import { useNavigation } from '../../context/NavigationContext';
import { FullscreenChart } from '../common/FullscreenChart';
import { getPlayerCampFromRole, getPlayerFinalRole } from '../../utils/datasyncExport';
import { useThemeAdjustedLycansColorScheme } from '../../types/api';
import { isVillageoisElite, getEffectivePower, VILLAGEOIS_ELITE_POWERS } from '../../utils/roleUtils';
import type { GameLogEntry } from '../../hooks/useCombinedRawData';
import { getPlayerTimeAliveDurations } from '../../hooks/utils/survivalStatisticsUtils';

interface RoleStats {
  name: string;
  appearances: number;
  wins: number;
  winsWithoutRoleChange: number;
  gamesWithoutRoleChange: number;
  winRate: string;
  winRateDisplay: number;
  survivalRate: number | null;
  roleBreakdown?: { role: string; count: number }[];
}

interface RoleStatsAccumulator {
  appearances: number;
  wins: number;
  winsWithoutRoleChange: number;
  gamesWithoutRoleChange: number;
  totalAliveDuration: number;
  totalPlayedDuration: number;
}

type SecondaryRoleCampFilter = 'all' | 'villageois' | 'loup' | 'autres';

interface RoleData {
  villageoisPowers: RoleStats[];
  loupPowers: RoleStats[];
  secondaryRoles: RoleStats[];
  secondaryRolesByCamp: Record<'villageois' | 'loup' | 'autres', RoleStats[]>;
  villageoisEliteCombinations: RoleStats[];
}

const createRoleStatsAccumulator = (): RoleStatsAccumulator => ({
  appearances: 0,
  wins: 0,
  winsWithoutRoleChange: 0,
  gamesWithoutRoleChange: 0,
  totalAliveDuration: 0,
  totalPlayedDuration: 0
});

function addTimeAliveToRoleStats(
  stats: RoleStatsAccumulator,
  durations: ReturnType<typeof getPlayerTimeAliveDurations>
): void {
  if (!durations) return;
  stats.totalAliveDuration += durations.aliveDuration;
  stats.totalPlayedDuration += durations.gameDuration;
}

function getRoleSurvivalRate(stats: RoleStatsAccumulator): number | null {
  return stats.totalPlayedDuration > 0
    ? (stats.totalAliveDuration / stats.totalPlayedDuration) * 100
    : null;
}

/**
 * Compute role statistics for all players combined
 */
// eslint-disable-next-line react-refresh/only-export-components
export function computeAllPlayersRoleStats(gameData: GameLogEntry[]): RoleData | null {
  if (gameData.length === 0) {
    return null;
  }

  const villageoisPowersMap = new Map<string, RoleStatsAccumulator>();
  const loupPowersMap = new Map<string, RoleStatsAccumulator & { roleBreakdown: Map<string, number> }>();
  const secondaryRolesMap = new Map<string, RoleStatsAccumulator & {
    byCamp: Record<'villageois' | 'loup' | 'autres', RoleStatsAccumulator>
  }>();
  const villageoisEliteCombinationsMap = new Map<string, RoleStatsAccumulator>();

  gameData.forEach((game) => {
    // Only consider modded games for power statistics
    if (!game.Modded) {
      return;
    }

    // Track Villageois Élite combinations for this game
    const villageoisElitePowers: string[] = [];
    let villageoisWon = false;
    let anyEliteRoleChanged = false;
    const villageoisEliteTimeAlive = { aliveDuration: 0, gameDuration: 0 };

    game.PlayerStats.forEach((playerStat) => {
      // Skip games where the player's role is "Inconnu"
      if (playerStat.MainRoleInitial === 'Inconnu') {
        return;
      }

      const timeAliveDurations = getPlayerTimeAliveDurations(game, playerStat);
      const playerWon = playerStat.Victorious;
      
      // Check if the player's role changed during the game
      const finalRole = getPlayerFinalRole(playerStat.MainRoleInitial, playerStat.MainRoleChanges || []);
      let roleChanged = finalRole !== playerStat.MainRoleInitial;
      // Louveteau transforming into Loup is an inherent game mechanic, not a "real" role change:
      // all games played as Louveteau should count toward its win rate
      if (playerStat.MainRoleInitial === 'Louveteau') roleChanged = false;
      
      // Get player's camp - check for wolf family (Loup, Traître, Louveteau)
      const playerCamp = getPlayerCampFromRole(playerStat.MainRoleInitial);
      const isWolfFamily = playerCamp === 'Loup' || playerCamp === 'Traître' || playerCamp === 'Louveteau';

      // Track Villageois victories for combination stats
      if (playerCamp === 'Villageois' && playerStat.Victorious) {
        villageoisWon = true;
      }

      // Special handling for Villageois Élite powers 
      // This handles both legacy format (MainRoleInitial === 'Chasseur') and new format (Villageois Élite + Power)
      if (playerCamp === 'Villageois' && isVillageoisElite(playerStat)) {
        const effectivePower = getEffectivePower(playerStat);
        if (effectivePower && VILLAGEOIS_ELITE_POWERS.includes(effectivePower as typeof VILLAGEOIS_ELITE_POWERS[number])) {
          // Add to combination tracking
          villageoisElitePowers.push(effectivePower);
          if (roleChanged) {
            anyEliteRoleChanged = true;
          }
          if (timeAliveDurations) {
            villageoisEliteTimeAlive.aliveDuration += timeAliveDurations.aliveDuration;
            villageoisEliteTimeAlive.gameDuration += timeAliveDurations.gameDuration;
          }

          const currentStats = villageoisPowersMap.get(effectivePower) || { 
            ...createRoleStatsAccumulator()
          };
          addTimeAliveToRoleStats(currentStats, timeAliveDurations);
          villageoisPowersMap.set(effectivePower, {
            ...currentStats,
            appearances: currentStats.appearances + 1,
            wins: currentStats.wins + (playerWon ? 1 : 0),
            winsWithoutRoleChange: currentStats.winsWithoutRoleChange + (!roleChanged && playerWon ? 1 : 0),
            gamesWithoutRoleChange: currentStats.gamesWithoutRoleChange + (!roleChanged ? 1 : 0)
          });
        }
      }
      // Process Power (only for Villageois and Loup camps)
      else if (playerStat.Power && playerStat.Power.trim() !== '' && playerStat.Power !== 'Inconnu') {
        if (playerCamp === 'Villageois') {
          const currentStats = villageoisPowersMap.get(playerStat.Power) || createRoleStatsAccumulator();
          addTimeAliveToRoleStats(currentStats, timeAliveDurations);
          villageoisPowersMap.set(playerStat.Power, {
            ...currentStats,
            appearances: currentStats.appearances + 1,
            wins: currentStats.wins + (playerWon ? 1 : 0),
            winsWithoutRoleChange: currentStats.winsWithoutRoleChange + (!roleChanged && playerWon ? 1 : 0),
            gamesWithoutRoleChange: currentStats.gamesWithoutRoleChange + (!roleChanged ? 1 : 0)
          });
        } else if (isWolfFamily) {
          const currentStats = loupPowersMap.get(playerStat.Power) || {
            ...createRoleStatsAccumulator(),
            roleBreakdown: new Map<string, number>() 
          };
          // Track the main role (Loup, Traître, Louveteau)
          const roleBreakdown = currentStats.roleBreakdown;
          roleBreakdown.set(
            playerStat.MainRoleInitial, 
            (roleBreakdown.get(playerStat.MainRoleInitial) || 0) + 1
          );
          addTimeAliveToRoleStats(currentStats, timeAliveDurations);
          loupPowersMap.set(playerStat.Power, {
            ...currentStats,
            appearances: currentStats.appearances + 1,
            wins: currentStats.wins + (playerWon ? 1 : 0),
            winsWithoutRoleChange: currentStats.winsWithoutRoleChange + (!roleChanged && playerWon ? 1 : 0),
            gamesWithoutRoleChange: currentStats.gamesWithoutRoleChange + (!roleChanged ? 1 : 0),
            roleBreakdown: roleBreakdown
          });
        }
      }
      // No power - add to "Aucun pouvoir" category for Villageois or Loup camps
      // But skip if the power is explicitly "Inconnu" (incomplete data)
      else if ((playerCamp === 'Villageois' || isWolfFamily) && 
               playerStat.Power !== 'Inconnu') {
        if (playerCamp === 'Villageois') {
          const currentStats = villageoisPowersMap.get('Aucun pouvoir') || createRoleStatsAccumulator();
          addTimeAliveToRoleStats(currentStats, timeAliveDurations);
          villageoisPowersMap.set('Aucun pouvoir', {
            ...currentStats,
            appearances: currentStats.appearances + 1,
            wins: currentStats.wins + (playerWon ? 1 : 0),
            winsWithoutRoleChange: currentStats.winsWithoutRoleChange + (!roleChanged && playerWon ? 1 : 0),
            gamesWithoutRoleChange: currentStats.gamesWithoutRoleChange + (!roleChanged ? 1 : 0)
          });
        } else {
          const currentStats = loupPowersMap.get('Aucun pouvoir') || {
            ...createRoleStatsAccumulator(),
            roleBreakdown: new Map<string, number>() 
          };
          const roleBreakdown = currentStats.roleBreakdown;
          roleBreakdown.set(
            playerStat.MainRoleInitial, 
            (roleBreakdown.get(playerStat.MainRoleInitial) || 0) + 1
          );
          addTimeAliveToRoleStats(currentStats, timeAliveDurations);
          loupPowersMap.set('Aucun pouvoir', {
            ...currentStats,
            appearances: currentStats.appearances + 1,
            wins: currentStats.wins + (playerWon ? 1 : 0),
            winsWithoutRoleChange: currentStats.winsWithoutRoleChange + (!roleChanged && playerWon ? 1 : 0),
            gamesWithoutRoleChange: currentStats.gamesWithoutRoleChange + (!roleChanged ? 1 : 0),
            roleBreakdown: roleBreakdown
          });
        }
      }

      // Additionally track Traître and Louveteau as separate entries in the Loup chart
      if (isWolfFamily && (playerStat.MainRoleInitial === 'Traître' || playerStat.MainRoleInitial === 'Louveteau')) {
        const roleName = playerStat.MainRoleInitial;
        const currentStats = loupPowersMap.get(roleName) || { 
          ...createRoleStatsAccumulator(),
          roleBreakdown: new Map<string, number>() 
        };
        addTimeAliveToRoleStats(currentStats, timeAliveDurations);
        loupPowersMap.set(roleName, {
          ...currentStats,
          appearances: currentStats.appearances + 1,
          wins: currentStats.wins + (playerWon ? 1 : 0),
          winsWithoutRoleChange: currentStats.winsWithoutRoleChange + (!roleChanged && playerWon ? 1 : 0),
          gamesWithoutRoleChange: currentStats.gamesWithoutRoleChange + (!roleChanged ? 1 : 0),
          roleBreakdown: currentStats.roleBreakdown
        });
      }

      // Process Secondary Role (for all camps)
      if (playerStat.SecondaryRole && playerStat.SecondaryRole.trim() !== '' && playerStat.SecondaryRole !== 'Inconnu') {
        const campKey: 'villageois' | 'loup' | 'autres' = playerCamp === 'Villageois' ? 'villageois' : (isWolfFamily ? 'loup' : 'autres');
        const currentStats = secondaryRolesMap.get(playerStat.SecondaryRole) || { 
          ...createRoleStatsAccumulator(),
          byCamp: {
            villageois: createRoleStatsAccumulator(),
            loup: createRoleStatsAccumulator(),
            autres: createRoleStatsAccumulator()
          }
        };
        currentStats.appearances += 1;
        currentStats.wins += playerWon ? 1 : 0;
        currentStats.winsWithoutRoleChange += (!roleChanged && playerWon) ? 1 : 0;
        currentStats.gamesWithoutRoleChange += !roleChanged ? 1 : 0;
        addTimeAliveToRoleStats(currentStats, timeAliveDurations);
        currentStats.byCamp[campKey].appearances += 1;
        currentStats.byCamp[campKey].wins += playerWon ? 1 : 0;
        currentStats.byCamp[campKey].winsWithoutRoleChange += (!roleChanged && playerWon) ? 1 : 0;
        currentStats.byCamp[campKey].gamesWithoutRoleChange += !roleChanged ? 1 : 0;
        addTimeAliveToRoleStats(currentStats.byCamp[campKey], timeAliveDurations);
        secondaryRolesMap.set(playerStat.SecondaryRole, currentStats);
      }
    });

    // Process Villageois Élite combination for this game
    if (villageoisElitePowers.length > 0) {
      // Sort powers alphabetically and create combination string
      const sortedPowers = [...villageoisElitePowers].sort();
      const combinationName = sortedPowers.join(' + ');
      
      const currentStats = villageoisEliteCombinationsMap.get(combinationName) || {
        ...createRoleStatsAccumulator()
      };
      addTimeAliveToRoleStats(currentStats, villageoisEliteTimeAlive);
      
      villageoisEliteCombinationsMap.set(combinationName, {
        ...currentStats,
        appearances: currentStats.appearances + 1,
        wins: currentStats.wins + (villageoisWon ? 1 : 0),
        winsWithoutRoleChange: currentStats.winsWithoutRoleChange + (!anyEliteRoleChanged && villageoisWon ? 1 : 0),
        gamesWithoutRoleChange: currentStats.gamesWithoutRoleChange + (!anyEliteRoleChanged ? 1 : 0)
      });
    }
  });

  // Convert maps to sorted arrays
  const mapToArrayVillageois = (map: Map<string, RoleStatsAccumulator>): RoleStats[] => {
    return Array.from(map.entries())
      .map(([name, stats]) => ({
        name,
        appearances: stats.appearances,
        wins: stats.wins,
        winsWithoutRoleChange: stats.winsWithoutRoleChange,
        gamesWithoutRoleChange: stats.gamesWithoutRoleChange,
        winRate: stats.gamesWithoutRoleChange > 0 ? ((stats.winsWithoutRoleChange / stats.gamesWithoutRoleChange) * 100).toFixed(1) : '0.0',
        winRateDisplay: Math.max(
          stats.gamesWithoutRoleChange > 0 ? (stats.winsWithoutRoleChange / stats.gamesWithoutRoleChange) * 100 : 0,
          1
        ),
        survivalRate: getRoleSurvivalRate(stats)
      }))
      .sort((a, b) => b.appearances - a.appearances);
  };

  const mapToArrayLoup = (map: Map<string, RoleStatsAccumulator & { roleBreakdown: Map<string, number> }>): RoleStats[] => {
    return Array.from(map.entries())
      .map(([name, stats]) => ({
        name,
        appearances: stats.appearances,
        wins: stats.wins,
        winsWithoutRoleChange: stats.winsWithoutRoleChange,
        gamesWithoutRoleChange: stats.gamesWithoutRoleChange,
        winRate: stats.gamesWithoutRoleChange > 0 ? ((stats.winsWithoutRoleChange / stats.gamesWithoutRoleChange) * 100).toFixed(1) : '0.0',
        winRateDisplay: Math.max(
          stats.gamesWithoutRoleChange > 0 ? (stats.winsWithoutRoleChange / stats.gamesWithoutRoleChange) * 100 : 0,
          1
        ),
        survivalRate: getRoleSurvivalRate(stats),
        roleBreakdown: Array.from(stats.roleBreakdown.entries())
          .map(([role, count]) => ({ role, count }))
          .sort((a, b) => b.count - a.count)
      }))
      .sort((a, b) => b.appearances - a.appearances);
  };

  const mapToArraySecondary = (map: typeof secondaryRolesMap, campFilter?: 'villageois' | 'loup' | 'autres'): RoleStats[] => {
    return Array.from(map.entries())
      .map(([name, entry]) => {
        const stats = campFilter ? entry.byCamp[campFilter] : entry;
        return {
          name,
          appearances: stats.appearances,
          wins: stats.wins,
          winsWithoutRoleChange: stats.winsWithoutRoleChange,
          gamesWithoutRoleChange: stats.gamesWithoutRoleChange,
          winRate: stats.gamesWithoutRoleChange > 0 ? ((stats.winsWithoutRoleChange / stats.gamesWithoutRoleChange) * 100).toFixed(1) : '0.0',
          winRateDisplay: Math.max(
            stats.gamesWithoutRoleChange > 0 ? (stats.winsWithoutRoleChange / stats.gamesWithoutRoleChange) * 100 : 0,
            1
          ),
          survivalRate: getRoleSurvivalRate(stats)
        };
      })
      .filter(entry => entry.appearances > 0)
      .sort((a, b) => b.appearances - a.appearances);
  };

  return {
    villageoisPowers: mapToArrayVillageois(villageoisPowersMap),
    loupPowers: mapToArrayLoup(loupPowersMap),
    secondaryRoles: mapToArraySecondary(secondaryRolesMap),
    secondaryRolesByCamp: {
      villageois: mapToArraySecondary(secondaryRolesMap, 'villageois'),
      loup: mapToArraySecondary(secondaryRolesMap, 'loup'),
      autres: mapToArraySecondary(secondaryRolesMap, 'autres')
    },
    villageoisEliteCombinations: mapToArrayVillageois(villageoisEliteCombinationsMap)
  };
}

export function RolesStatsChart() {
  const { navigateToGameDetails, navigationState, updateNavigationState } = useNavigation();
  const lycansColorScheme = useThemeAdjustedLycansColorScheme();
  const [chartMode, setChartMode] = useState<'appearances' | 'winRate' | 'survival'>(
    navigationState.rolesStatsState?.chartMode || 'appearances'
  );
  const [secondaryRoleCampFilter, setSecondaryRoleCampFilter] = useState<SecondaryRoleCampFilter>(
    (navigationState.rolesStatsState?.secondaryRoleCampFilter as SecondaryRoleCampFilter) || 'all'
  );
  
  const { data, isLoading, error } = usePlayerStatsBase((gameData) => 
    computeAllPlayersRoleStats(gameData)
  );

  // Save state to navigation context when it changes
  useEffect(() => {
    if (!navigationState.rolesStatsState || 
        navigationState.rolesStatsState.chartMode !== chartMode ||
        navigationState.rolesStatsState.secondaryRoleCampFilter !== secondaryRoleCampFilter) {
      updateNavigationState({
        rolesStatsState: {
          chartMode,
          secondaryRoleCampFilter
        }
      });
    }
  }, [chartMode, secondaryRoleCampFilter, navigationState.rolesStatsState, updateNavigationState]);

  // Function to handle chart mode change with persistence
  const handleChartModeChange = (newMode: 'appearances' | 'winRate' | 'survival') => {
    setChartMode(newMode);
    updateNavigationState({
      rolesStatsState: {
        chartMode: newMode,
        secondaryRoleCampFilter
      }
    });
  };

  // Prepare chart data with sorting based on mode (full dataset, no slicing)
  const chartData = useMemo(() => {
    if (!data) return { villageoisPowers: [], loupPowers: [], secondaryRoles: [], villageoisEliteCombinations: [] };

    // Sort function based on chart mode
    const sortFunction = chartMode === 'winRate'
      ? (a: RoleStats, b: RoleStats) => parseFloat(b.winRate) - parseFloat(a.winRate)
      : chartMode === 'survival'
        ? (a: RoleStats, b: RoleStats) => (b.survivalRate ?? -1) - (a.survivalRate ?? -1)
        : (a: RoleStats, b: RoleStats) => b.appearances - a.appearances;

    const sortRoleStats = (roleStats: RoleStats[]) => [...roleStats]
      .filter(role => chartMode !== 'survival' || role.survivalRate !== null)
      .sort(sortFunction);

    // Pick secondary roles based on camp filter
    const filteredSecondaryRoles = secondaryRoleCampFilter === 'all'
      ? data.secondaryRoles
      : data.secondaryRolesByCamp[secondaryRoleCampFilter];

    return {
      villageoisPowers: sortRoleStats(data.villageoisPowers),
      loupPowers: sortRoleStats(data.loupPowers),
      secondaryRoles: sortRoleStats(filteredSecondaryRoles),
      villageoisEliteCombinations: sortRoleStats(data.villageoisEliteCombinations)
    };
  }, [data, chartMode, secondaryRoleCampFilter]);

  if (isLoading) {
    return <div className="donnees-attente">Chargement des statistiques des rôles...</div>;
  }

  if (error) {
    return <div className="donnees-probleme">Erreur: {error}</div>;
  }

  if (!data) {
    return <div className="donnees-manquantes">Aucune donnée de rôle disponible</div>;
  }

  const hasVillageoisPowers = chartData.villageoisPowers.length > 0;
  const hasLoupPowers = chartData.loupPowers.length > 0;
  const hasSecondaryRoles = chartData.secondaryRoles.length > 0;
  const hasVillageoisEliteCombinations = chartData.villageoisEliteCombinations.length > 0;

  if (!hasVillageoisPowers && !hasLoupPowers && !hasSecondaryRoles && !hasVillageoisEliteCombinations) {
    return (
      <div className="donnees-manquantes">
        {chartMode === 'survival'
          ? 'Aucune donnée de temps en vie disponible pour les rôles affichés'
          : 'Aucun pouvoir ou rôle secondaire trouvé'}
      </div>
    );
  }

  // Custom tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length > 0) {
      const dataPoint = payload[0].payload;
      const hasRoleChanges = dataPoint.gamesWithoutRoleChange < dataPoint.appearances;
      
      return (
        <div style={{ 
          background: 'var(--bg-secondary)', 
          color: 'var(--text-primary)', 
          padding: 12, 
          borderRadius: 8,
          border: '1px solid var(--border-color)'
        }}>
          <div><strong>{dataPoint.name}</strong></div>
          <div>Apparitions: {dataPoint.appearances}</div>
          {hasRoleChanges && (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '0.25rem' }}>
              dont {dataPoint.appearances - dataPoint.gamesWithoutRoleChange} avec changement de rôle (exclu du calcul)
            </div>
          )}
          <div>Victoires: {dataPoint.winsWithoutRoleChange}</div>
          <div><strong>Taux de victoire: {dataPoint.winRate}%</strong></div>
          <div>
            <strong>
              Temps en vie: {dataPoint.survivalRate === null ? 'non disponible' : `${dataPoint.survivalRate.toFixed(1)}%`}
            </strong>
          </div>
          {dataPoint.roleBreakdown && dataPoint.roleBreakdown.length > 0 && (
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              <div style={{ fontStyle: 'italic' }}>Répartition par rôle:</div>
              {dataPoint.roleBreakdown.map((rb: { role: string; count: number }, idx: number) => (
                <div key={idx} style={{ marginLeft: '0.5rem' }}>
                  • {rb.role}: {rb.count}
                </div>
              ))}
            </div>
          )}
          <div style={{ 
            fontSize: '0.8rem', 
            color: 'var(--accent-primary)', 
            marginTop: '0.5rem',
            fontWeight: 'bold',
            textAlign: 'center',
            animation: 'pulse 1.5s infinite'
          }}>
            🖱️ Cliquez pour voir les parties
          </div>
        </div>
      );
    }
    return null;
  };

  // Common chart render function
  const renderRoleChart = (
    chartDataArray: RoleStats[],
    title: string,
    barColor: string,
    onBarClick: (roleName: string) => void,
    getBarColor?: (roleName: string, index: number) => string,
    headerControls?: React.ReactNode
  ) => {
    const dataKey = chartMode === 'appearances'
      ? 'appearances'
      : chartMode === 'winRate'
        ? 'winRateDisplay'
        : 'survivalRate';
    const yAxisLabel = chartMode === 'appearances'
      ? 'Nombre d\'apparitions'
      : chartMode === 'winRate'
        ? 'Taux de victoire (%)'
        : 'Temps en vie (%)';
    const yAxisDomain = chartMode === 'appearances' ? undefined : [0, 100];

    return (
      <div className="lycans-graphique-section">
        <h3>{title}</h3>
        {headerControls}
        <FullscreenChart title={(isFullscreen) => isFullscreen ? `${title} (Tous)` : `${title} (Top 15)`}>
          {(isFullscreen) => {
            const MAX_ENTRIES = 15;
            const displayData = isFullscreen ? chartDataArray : chartDataArray.slice(0, MAX_ENTRIES);
            
            return (
              <div style={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={displayData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={90}
                      interval={0}
                      fontSize={12}
                      tick={({ x, y, payload }) => (
                        <text
                          x={x}
                          y={y}
                          dy={16}
                          textAnchor="end"
                          fill="var(--text-secondary)"
                          fontSize={12}
                          transform={`rotate(-45 ${x} ${y})`}
                        >
                          {payload.value}
                        </text>
                      )}
                    />
                    <YAxis 
                      label={{ value: yAxisLabel, angle: 270, position: 'left', style: { textAnchor: 'middle' } }}
                      domain={yAxisDomain}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey={dataKey}
                      label={chartMode !== 'appearances' ? (props: any) => {
                        const { x, y, width, payload } = props;
                        if (x === undefined || y === undefined || width === undefined || !payload) return null;
                        const percentage = chartMode === 'winRate'
                          ? payload.winRate || '0'
                          : payload.survivalRate?.toFixed(1);
                        if (percentage === null || percentage === undefined) return null;
                        return (
                          <text 
                            x={(x as number) + (width as number) / 2} 
                            y={(y as number) - 5} 
                            fill="var(--text-primary)" 
                            textAnchor="middle" 
                            fontSize="12"
                            fontWeight="bold"
                          >
                            {percentage}%
                          </text>
                        );
                      } : undefined}
                      shape={(props) => {
                        const { x, y, width, height, payload, index } = props;
                        const entry = payload as RoleStats;
                        const fillColor = getBarColor ? getBarColor(entry.name, index ?? 0) : barColor;

                        return (
                          <Rectangle
                            x={x}
                            y={y}
                            width={width}
                            height={height}
                            fill={fillColor}
                            onClick={() => onBarClick(entry.name)}
                            style={{ cursor: 'pointer' }}
                          />
                        );
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            );
          }}
        </FullscreenChart>
      </div>
    );
  };

  return (
    <div className="lycans-camps-container">
      <h2>Statistiques Générales des Rôles et Pouvoirs</h2>

      {/* Chart Mode Filter - placed above all charts */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label htmlFor="chart-mode-select" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 'bold' }}>
          Affichage :
        </label>
        <select
          id="chart-mode-select"
          value={chartMode}
          onChange={(e) => handleChartModeChange(e.target.value as 'appearances' | 'winRate' | 'survival')}
          style={{
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            padding: '0.5rem',
            fontSize: '0.9rem',
            minWidth: '180px'
          }}
        >
          <option value="appearances">Apparitions</option>
          <option value="winRate">Taux de victoire</option>
          <option value="survival">Survie</option>
        </select>
      </div>

      <div className="lycans-graphiques-groupe">
        {hasVillageoisPowers && renderRoleChart(
          chartData.villageoisPowers,
          'Camp Villageois',
          'var(--chart-color-1)',
          (powerName) => {
            navigateToGameDetails({
              campFilter: {
                selectedCamp: 'Villageois',
                campFilterMode: chartMode === 'winRate' ? 'wins-only' : 'all-assignments'
              },
              selectedPower: powerName,
              fromComponent: `Statistiques des Rôles - Pouvoir: ${powerName}`
            });
          },
          (roleName) => {
            if (roleName === 'Chasseur' && lycansColorScheme['Chasseur']) {
              return lycansColorScheme['Chasseur'];
            }
            if (roleName === 'Alchimiste' && lycansColorScheme['Alchimiste']) {
              return lycansColorScheme['Alchimiste'];
            }
            if (roleName === 'Protecteur' && lycansColorScheme['Protecteur']) {
              return lycansColorScheme['Protecteur'];
            }
            if (roleName === 'Disciple' && lycansColorScheme['Disciple']) {
              return lycansColorScheme['Disciple'];
            }
            if (roleName === 'Guetteur' && lycansColorScheme['Guetteur']) {
              return lycansColorScheme['Guetteur'];
            }
            if (roleName === 'Purificateur' && lycansColorScheme['Purificateur']) {
              return lycansColorScheme['Purificateur'];
            }
            return 'var(--chart-color-1)';
          }
        )}

        {hasVillageoisEliteCombinations && renderRoleChart(
          chartData.villageoisEliteCombinations,
          'Combinaisons de Villageois Élite',
          'var(--chart-color-4)',
          (combinationName) => {
            navigateToGameDetails({
              campFilter: {
                selectedCamp: 'Villageois',
                campFilterMode: chartMode === 'winRate' ? 'wins-only' : 'all-assignments'
              },
              fromComponent: `Statistiques des Rôles - Combinaison: ${combinationName}`
            });
          },
          () => 'var(--chart-color-4)'
        )}

        {hasLoupPowers && renderRoleChart(
          chartData.loupPowers,
          'Camp Loups',
          'var(--chart-color-2)',
          (powerName) => {
            navigateToGameDetails({
              campFilter: {
                selectedCamp: 'Loup',
                campFilterMode: chartMode === 'winRate' ? 'wins-only' : 'all-assignments'
              },
              selectedPower: powerName,
              fromComponent: `Statistiques des Rôles - Pouvoir: ${powerName}`
            });
          },
          (roleName) => {
            if (roleName === 'Traître' && lycansColorScheme['Traître']) {
              return lycansColorScheme['Traître'];
            }
            if (roleName === 'Louveteau' && lycansColorScheme['Louveteau']) {
              return lycansColorScheme['Louveteau'];
            }
            return lycansColorScheme['Loup'] || 'var(--chart-color-2)';
          }
        )}

        {hasSecondaryRoles && renderRoleChart(
          chartData.secondaryRoles,
          'Rôles Secondaires',
          'var(--chart-color-3)',
          (secondaryRoleName) => {
            navigateToGameDetails({
              selectedSecondaryRole: secondaryRoleName,
              fromComponent: `Statistiques des Rôles - Rôle Secondaire: ${secondaryRoleName}`
            });
          },
          undefined,
          <div className="lycans-winrate-controls" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <label htmlFor="secondary-role-camp-filter" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Camp:
            </label>
            <select
              id="secondary-role-camp-filter"
              value={secondaryRoleCampFilter}
              onChange={(e) => setSecondaryRoleCampFilter(e.target.value as SecondaryRoleCampFilter)}
              style={{
                background: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                padding: '0.25rem 0.5rem',
                fontSize: '0.9rem'
              }}
            >
              <option value="all">Tous les camps</option>
              <option value="villageois">Camp Villageois</option>
              <option value="loup">Camp Loup</option>
              <option value="autres">Autres (Solo)</option>
            </select>
          </div>
        )}

        <div style={{ 
          fontSize: '0.9rem', 
          color: 'var(--text-secondary)', 
          fontStyle: 'italic',
          marginTop: '16px',
          padding: '8px',
          backgroundColor: 'var(--bg-tertiary)',
          borderRadius: '4px',
          border: '1px solid var(--border-color)'
        }}>
          {chartMode === 'survival'
            ? 'ℹ️ Le pourcentage de temps en vie compare le temps cumulé passé en vie à la durée cumulée des parties pour chaque entrée. Seules les parties en version 0.201 ou ultérieure avec des dates valides sont prises en compte.'
            : 'ℹ️ Les victoires et le taux de victoire excluent les parties où le rôle principal a changé en cours de partie (ex: Garde en Chasseur, réssucité en Zombie par un Vaudou, etc...).'}
        </div>
      </div>
    </div>
  );
}
