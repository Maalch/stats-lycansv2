import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { mergeUrlState, parseUrlState } from '../utils/urlManager';

export interface PlayerPairFilter {
  selectedPlayerPair: string[]; // Array of exactly 2 players (e.g., ["Player1", "Player2"])
  selectedPairRole: 'wolves' | 'lovers' | 'agents'; // Role the pair played together
}

export interface MultiPlayerFilter {
  selectedPlayers: string[]; // For filtering games where all these players participated (comparison scenarios)
  playersFilterMode: 'all-common-games' | 'opposing-camps' | 'same-camp'; // Mode for multi-player filtering
  winnerPlayer?: string; // For head-to-head scenarios, specify which player should be the winner
}

export interface CampFilter {
  selectedCamp: string; // The camp to filter by
  campFilterMode: 'wins-only' | 'all-assignments'; // How to filter by camp: only wins or all assignments
  _smallCamps?: string[]; // List of small camps for "Autres" category
  excludeWolfSubRoles?: boolean; // When true, excludes wolf sub roles from main camp filtering (example: "Loups sans Traître/Louveteau")
  excludeVillagers?: boolean; // When true, excludes villager sub roles from main camp filtering (example: "Villageois sans Chasseur/Alchimiste")
}

export interface NavigationFilters {
  selectedPlayer?: string;
  selectedPlayerWinMode?: 'wins-only' | 'all-assignments'; // How to filter by selected player: only wins or all assignments
  selectedGame?: string; // Changed from number to string to support DisplayedId format (e.g., "Ponce #123")
  selectedVictoryType?: string;
  selectedDate?: string; // For filtering by specific date (DD/MM/YYYY) or period (MM/YYYY)
  fromComponent?: string; // Track which component triggered the navigation
  selectedHarvestRange?: string; // For filtering by harvest percentage range (e.g., "0-25%", "26-50%", etc.)
  selectedGameDuration?: number; // For filtering by specific number of days (e.g., 3, 4, 5)
  selectedGameIds?: string[]; // Changed from number[] to string[] to support DisplayedId format
  selectedMapName?: string; // For filtering by map name (e.g., "Village", "Château", "Autres")
  selectedPower?: string; // For filtering by specific power (e.g., "Voyant", "Sorcière", "Aucun pouvoir")
  selectedSecondaryRole?: string; // For filtering by secondary role (e.g., "Cupidon", "Amoureux")
  
  // Grouped filters - all properties in each group must be provided together
  campFilter?: CampFilter;
  playerPairFilter?: PlayerPairFilter;
  multiPlayerFilter?: MultiPlayerFilter;
}

export interface CampPerformanceState {
  selectedCampPerformanceCamp: string;
  selectedCampPerformanceMinGames: number;
  viewMode: 'performance' | 'playPercentage';
}

export interface PlayerComparisonState {
  selectedPlayer1: string;
  selectedPlayer2: string;
  showDetailedStats: boolean;
}

export interface PlayersGeneralState {
  minGamesForWinRate: number;
  winRateOrder: 'best' | 'worst';
  focusChart?: 'participation' | 'winRate'; // Which chart to focus on when navigating
}

export interface DeathStatisticsState {
  selectedCamp: string;
  victimCampFilter?: string;
  minGamesForAverage: number;
  selectedView?: 'killers' | 'deaths' | 'hunter' | 'survival' | 'meetingSurvival' | 'seer'; // Which view is currently displayed
  focusChart?: 'totalKills' | 'averageKills' | 'totalDeaths' | 'survivalRate'; // Which chart to focus on when navigating
}

export interface VotingStatsState {
  selectedCategory: 'overview' | 'behavior' | 'timing';
  selectedView: 'behavior' | 'accuracy' | 'targets' | 'voteRate' | 'skipRate' | 'abstentionRate';
}

export interface PlayerHistoryMapState {
  selectedCamp: string;
}

export interface PlayerHistoryRolesState {
  chartMode: 'appearances' | 'winRate';
}

export interface RolesStatsState {
  chartMode: 'appearances' | 'winRate' | 'survival';
  secondaryRoleCampFilter?: string;
}

export interface TalkingTimeState {
  minGames: number;
  displayMode: 'total' | 'outside' | 'during';
  campFilter?: string; // 'all', 'villageois', 'loup', or 'autres'
  focusChart?: string; // For future expansion if needed
}

export interface LootStatsState {
  minGames: number;
  campFilter?: string; // 'all', 'villageois', 'loup', or 'autres'
  view?: string; // 'normalized' or 'total'
}

export interface MovementStatsState {
  minGames: number;
  view?: string; // 'running', 'immobile', or 'breakdown'
  campFilter?: string; // 'all', 'villageois', 'loup', or 'autres'
}

export interface RoleActionsRankingState {
  minWolfGames: number;
  minHunterGames: number;
  sortOrder?: 'highest' | 'lowest';
}

export interface DeathLocationState {
  selectedCamp: string;
  selectedDeathTypes?: string[]; // Array of selected death type codes for multi-select filtering
}

export interface MonthlyRankingState {
  selectedMonth?: string; // "YYYY-MM" for monthly ranking view
  currentGameIndex?: number; // 0 = show all games/months, >0 = show first N frames (for animation)
  playSpeed?: number; // Animation speed in milliseconds (500, 1000, 2000)
  rankingPeriod?: 'monthly' | 'yearly'; // Toggle between monthly and yearly ranking
  selectedYear?: string; // "YYYY" for yearly ranking view
}

export interface PotionScrollStatsState {
  minGames: number;
  campFilter?: string;
  effectFilter?: string;
  selectedView?: string;
  minAssassinUses?: number;
  minMinusculeUses?: number;
}

export interface PlayerSynergyState {
  minSameCampGames: number;
}

export interface SurvivalViewState {
  minGamesForTimeAlive: number;
}

export interface NavigationState {
  // PlayerGameHistoryChart state
  selectedPlayerName?: string;
  groupingMethod?: 'session' | 'month';
  selectedViewType?: 'performance' | 'camp' | 'map' | 'kills';
  // PlayerPairingStatsChart state
  selectedPairingTab?: 'wolves' | 'lovers' | 'agents' | 'synergies';
  selectedPairingPlayers?: string[]; // Array of 1 or 2 player names for pairing filter
  // DeathStatisticsChart state
  deathStatsSelectedCamp?: string;
  // PlayerSeriesChart state
  selectedSeriesType?: 'villageois' | 'loup' | 'nowolf' | 'solo' | 'wins' | 'losses' | 'deaths' | 'survival' | 'deathT1' | 'kills';
  seriesViewMode?: 'best' | 'ongoing';
  // PlayerSelectionPage state
  selectedPlayerSelectionView?: 'rankings' | 'titles' | 'achievements' | 'evolution' | 'camps' | 'kills' | 'roles' | 'actions' | 'roleactions' | 'deathmap' | 'talkingtime' | 'colors' ;
  
  // Grouped state - all properties in each group must be provided together
  campPerformanceState?: CampPerformanceState;
  playerComparisonState?: PlayerComparisonState;
  playersGeneralState?: PlayersGeneralState;
  deathStatisticsState?: DeathStatisticsState;
  votingStatsState?: VotingStatsState;
  playerHistoryMapState?: PlayerHistoryMapState;
  playerHistoryRolesState?: PlayerHistoryRolesState;
  rolesStatsState?: RolesStatsState;
  talkingTimeState?: TalkingTimeState;
  lootStatsState?: LootStatsState;
  movementStatsState?: MovementStatsState;
  deathLocationState?: DeathLocationState;
  roleActionsRankingState?: RoleActionsRankingState;
  monthlyRankingState?: MonthlyRankingState;
  potionScrollStatsState?: PotionScrollStatsState;
  playerSynergyState?: PlayerSynergyState;
  survivalViewState?: SurvivalViewState;
}

interface NavigationContextType {
  currentView: string;
  navigationFilters: NavigationFilters;
  navigationState: NavigationState;
  navigateToGameDetails: (filters?: NavigationFilters) => void;
  navigateBack: () => void;
  clearNavigation: () => void;
  updateNavigationState: (state: Partial<NavigationState>) => void;
  // Tab navigation
  requestedTab?: { mainTab: string; subTab?: string };
  navigateToTab: (mainTab: string, subTab?: string) => void;
  clearTabNavigation: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [currentView, setCurrentView] = useState<string>('');
  const [navigationFilters, setNavigationFilters] = useState<NavigationFilters>({});
  const [navigationState, setNavigationState] = useState<NavigationState>({});
  const [requestedTab, setRequestedTab] = useState<{ mainTab: string; subTab?: string } | undefined>();
  // Prevent syncFromUrl from overwriting filters set directly by navigateToGameDetails
  const skipNextUrlChangeSyncRef = useRef(false);

  // Initialize view from URL on mount
  useEffect(() => {
    const urlState = parseUrlState();
    if (urlState.view === 'gameDetails') {
      setCurrentView('gameDetails');
      // Restore navigation filters from URL
      const filters: NavigationFilters = {};
      if (urlState.selectedPlayer) filters.selectedPlayer = decodeURIComponent(urlState.selectedPlayer);
      if (urlState.selectedGame) filters.selectedGame = urlState.selectedGame;
      if (urlState.selectedGameIds) filters.selectedGameIds = urlState.selectedGameIds.split(',');
      if (urlState.fromComponent) filters.fromComponent = decodeURIComponent(urlState.fromComponent);
      setNavigationFilters(filters);
    }
  }, []);

  // Sync state from URL to context
  const syncFromUrl = useCallback(() => {
    if (skipNextUrlChangeSyncRef.current) {
      skipNextUrlChangeSyncRef.current = false;
      return;
    }
    const urlState = parseUrlState();
    if (urlState.view === 'gameDetails') {
      setCurrentView('gameDetails');
      // Restore navigation filters from URL
      const filters: NavigationFilters = {};
      if (urlState.selectedPlayer) filters.selectedPlayer = decodeURIComponent(urlState.selectedPlayer);
      if (urlState.selectedGame) filters.selectedGame = urlState.selectedGame;
      if (urlState.selectedGameIds) filters.selectedGameIds = urlState.selectedGameIds.split(',');
      if (urlState.fromComponent) filters.fromComponent = decodeURIComponent(urlState.fromComponent);
      setNavigationFilters(filters);
    } else {
      // No view in URL means we're back to the main view
      setCurrentView('');
      setNavigationFilters({});
      
      // CRITICAL FIX: If the URL has tab=gameDetails without view=gameDetails,
      // it means we navigated back but the tab param is stale.
      // Replace it with a sensible default tab.
      if (urlState.tab === 'gameDetails') {
        mergeUrlState({ tab: 'playerSelection' }, 'replace');
      }
    }
  }, []); // No dependencies - always sync directly from URL

  // Listen for popstate events (browser back/forward)
  useEffect(() => {
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [syncFromUrl]);

  // Listen for custom urlchange events (when URL is updated programmatically)
  useEffect(() => {
    const handleUrlChange = () => {
      syncFromUrl();
    };

    window.addEventListener('urlchange', handleUrlChange);
    return () => window.removeEventListener('urlchange', handleUrlChange);
  }, [syncFromUrl]);

  const navigateToGameDetails = useCallback((filters: NavigationFilters = {}) => {
    setNavigationFilters(filters);
    setCurrentView('gameDetails');
    
    // Skip the urlchange event triggered by the mergeUrlState below,
    // so syncFromUrl doesn't overwrite the full filters (e.g. campFilter) with the URL-only subset
    skipNextUrlChangeSyncRef.current = true;

    // Persist navigation to URL with pushState (creates history entry)
    mergeUrlState({
      view: 'gameDetails',
      selectedPlayer: filters.selectedPlayer ? encodeURIComponent(filters.selectedPlayer) : undefined,
      selectedGame: filters.selectedGame,
      selectedGameIds: filters.selectedGameIds ? filters.selectedGameIds.join(',') : undefined,
      fromComponent: filters.fromComponent ? encodeURIComponent(filters.fromComponent) : undefined,
    }, 'push');
  }, []);

  const navigateBack = useCallback(() => {
    // Only use browser's back functionality
    // The popstate event will automatically sync state from URL
    if (window.history.length > 1) {
      window.history.back();
    } else {
      // Fallback if no history - manually clear navigation
      setCurrentView('');
      setNavigationFilters({});
      mergeUrlState({
        view: undefined,
        selectedPlayer: undefined,
        selectedGame: undefined,
        fromComponent: undefined,
      }, 'replace');
    }
  }, []);

  const clearNavigation = useCallback(() => {
    setCurrentView('');
    setNavigationFilters({});
    setNavigationState({});
    
    // Clear view from URL (silently update)
    mergeUrlState({
      view: undefined,
      selectedPlayer: undefined,
      selectedGame: undefined,
      selectedGameIds: undefined,
      fromComponent: undefined,
    }, 'replace');
  }, []);

  const updateNavigationState = useCallback((state: Partial<NavigationState>) => {
    setNavigationState(prev => ({ ...prev, ...state }));
  }, []);

  const navigateToTab = useCallback((mainTab: string, subTab?: string) => {
    setRequestedTab({ mainTab, subTab });
  }, []);

  const clearTabNavigation = useCallback(() => {
    setRequestedTab(undefined);
  }, []);

  return (
    <NavigationContext.Provider value={{
      currentView,
      navigationFilters,
      navigationState,
      navigateToGameDetails,
      navigateBack,
      clearNavigation,
      updateNavigationState,
      requestedTab,
      navigateToTab,
      clearTabNavigation
    }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
