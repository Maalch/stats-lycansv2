export const APP_VERSION = '1.9.18';

// Changelog data
export interface ChangelogEntry {
  version: string;
  date: string;
  description: string;
  link?: {
    mainTab: string;
    subTab?: string;
    text: string; // The text to make clickable (e.g., "Joueurs / Séries")
    navigationState?: Record<string, any>; // Additional navigation state to set
  };
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: 'v1.9.18',
    date: '01/12/2026',
    description: 'Ajout du mode "Survie" aux statistiques générales des rôles et pouvoirs dans',
    link: {
      mainTab: 'general',
      subTab: 'rolesStats',
      text: 'Stats Parties / Rôles'
    }
  },
  {
    version: 'v1.9.17',
    date: '29/09/2026',
    description: 'Ajout d\'une nouvelle série "Séries avec Kill" (parties consécutives avec au moins un kill) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'series',
      text: 'Classements / Séries / Séries avec Kill',
      navigationState: {
        selectedSeriesType: 'kills'
      }
    }
  },
    {
    version: 'v1.9.16',
    date: '09/09/2026',
    description: 'Ajout d\'un nouveau succès : "Commentateur esport" dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueurs / Succès',
      navigationState: { selectedPlayerSelectionView: 'achievements' }
    }
  },
    {
    version: 'v1.9.15',
    date: '28/08/2026',
    description: 'Ajout de deux nouveaux succès : "1-2-3 Soleil" et "Maire Infiltré·e" dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueurs / Succès',
      navigationState: { selectedPlayerSelectionView: 'achievements' }
    }
  },
  {
    version: 'v1.9.14',
    date: '11/08/2026',
    description: 'Ajout d\'un classement du pourcentage de temps en vie par partie (basé sur l\'heure de mort réelle, parties en version 0.201+) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'deathStats',
      text: 'Classements / Morts & Kills / Survie',
      navigationState: {
        deathStatisticsState: {
          selectedCamp: 'Tous les camps',
          selectedView: 'survival'
        }
      }
    }
  },
  {
    version: 'v1.9.12',
    date: '05/08/2026',
    description: 'Ajout d\'un classement des chasseurs les plus précis (avec filtre "Min. tir de chasseur") dans',
    link: {
      mainTab: 'rankings',
      subTab: 'deathStats',
      text: 'Classements / Morts & Kills',
      navigationState: {
        deathStatisticsState: {
          selectedCamp: 'Tous les camps',
          selectedView: 'hunter'
        }
      }
    }
  },
  {
    version: 'v1.9.11',
    date: '05/08/2026',
    description: 'Ajout d\'un graphique du taux de victoire des camps à phase active (La Bête, Mercenaire, Contrebandier, Cultiste) dans',
    link: {
      mainTab: 'general',
      subTab: 'camps',
      text: 'Stats Parties / Camps'
    }
  },
  {
    version: 'v1.9.10',
    date: '16/07/2026',
    description: 'Amélioration de la navigation et de l\'affichage de la page de Clips dans',
    link: {
      mainTab: 'clips',
      text: 'Clips'
    }
  },
  {
    version: 'v1.9.9',
    date: '16/07/2026',
    description: 'Ajouts d\'un filtre de camp sur les classements temps de paroles dans',
    link: {
      mainTab: 'rankings',
      subTab: 'talkingTime',
      text: 'Classements / Temps de Parole'
    }
  },
  {
    version: 'v1.9.8',
    date: '25/06/2026',
    description: 'Ajout d\'une page "Évènements" : impact des évènements journaliers (Éclipse, Peste, Pleine lune, etc.) sur le taux de victoire par camp, sur les parties en version 0.288+, dans',
    link: {
      mainTab: 'general',
      subTab: 'events',
      text: 'Stats Parties / Évènements'
    }
  },
  {
    version: 'v1.9.7',
    date: '16/06/2026',
    description: 'Ajout d\'une page sur les zones des Transformations : zone de transformation, nombre de kills et taux de victoire du camp Loups pondéré par zone de transformation (Village), dans',
    link: {
      mainTab: 'general',
      subTab: 'transformationZones',
      text: 'Stats Parties / Transformations'
    }
  },
  {
    version: 'v1.9.6',
    date: '16/06/2026',
    description: 'Ajout d\'une page "Boule de Cristal" : classement des Loups par taux de kills via devinette de rôle et des Villageois par taux de morts par devinette du rôle, sur les parties en version 0.284+, dans',
    link: {
      mainTab: 'rankings',
      subTab: 'deathStats',
      text: 'Classements / Morts & Kills / Boule de Cristal',
      navigationState: {
        deathStatisticsState: {
          selectedCamp: 'Tous les camps',
          selectedView: 'seer'
        }
      }
    }
  },
  {
    version: 'v1.9.5',
    date: '02/06/2026',
    description: 'Ajout d\'une info mise en avant basée sur les dernières parties sur la carte joueur : série en cours, succès récent, classement mensuel, record de kills/loot, tendance de victoire ou première victoire solo — avec navigation directe vers la page correspondante, dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueurs'
    }
  },
  {
    version: 'v1.9.4',
    date: '27/05/2026',
    description: 'Ajout d\'une chronologie interactive dans le détail des parties : timeline par journée (Jour, Nuit, Réunion) avec toutes les actions des joueurs (transformations, gadgets, potions, tirs, votes, morts) dans',
    link: {
      mainTab: 'gameDetails',
      text: 'Détails des Parties'
    }
  },
  {
    version: 'v1.9.3',
    date: '13/05/2026',
    description: 'Ajout d\'une page "Déplacements" : classement des joueurs par type de déplacement (% temps en course, % temps immobile, répartition moyenne par partie), avec filtre par camp dans',
    link: {
      mainTab: 'rankings',
      subTab: 'movementStats',
      text: 'Classements / Déplacements'
    }
  },
  {
    version: 'v1.9.2',
    date: '13/05/2026',
    description: 'Ajout d\'un onglet "Influence" : analyse de l\'impact du temps de parole et du timing de vote sur les éliminations (effet 1er votant, relation parole/élimination, influence du plus gros parleur, timing de vote, effet bandwagon) dans',
    link: {
      mainTab: 'general',
      subTab: 'voteInfluence',
      text: 'Stats Parties / Influence'
    }
  },
  {
    version: 'v1.9.1',
    date: '29/04/2026',
    description: 'Ajout d\'une page "Règles du Jeu" : référentiel complet des mécaniques de jeu (camps, rôles, pouvoirs, accessoires, gadgets, effets, événements et sabotages) avec recherche et navigation par catégorie dans',
    link: {
      mainTab: 'gameReference',
      text: 'Règles du Jeu'
    }
  },
  {
    version: 'v1.8.12',
    date: '29/04/2026',
    description: 'Ajout d\'un classement des joueurs par nombre de sabotages effectués par partie jouée en Loup dans',
    link: {
      mainTab: 'rankings',
      subTab: 'roleActions',
      text: 'Classements / Actions des Rôles'
    }
  },
  {
    version: 'v1.8.11',
    date: '29/04/2026',
    description: 'Ajout des statistiques de sabotages dans l\'historique individuel du joueur (total, moyenne par partie en Loup, répartition par emplacement) dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Actions des Rôles',
      navigationState: {
        selectedPlayerSelectionView: 'roleactions'
      }
    }
  },
  {
    version: 'v1.8.10',
    date: '29/04/2026',
    description: 'Ajout du graphique "Taux de Kill - Potion Minuscule" : ratio de morts écrasé par rapport aux potions Minuscule bues, dans',
    link: {
      mainTab: 'rankings',
      subTab: 'potionScrollStats',
      text: 'Stats Joueurs / Potions & Parchemins / Potions - Détails',
      navigationState: { potionScrollStatsState: { selectedView: 'potionsDetails', minGames: 5, minAssassinUses: 5, minMinusculeUses: 5 } }
    }
  },
  {
    version: 'v1.8.9',
    date: '08/04/2026',
    description: 'Ajout d\'un simulateur (supprimé depuis, pas assez utile)',
  },
  {
    version: 'v1.8.8',
    date: '02/04/2026',
    description: 'Ajout d\'un nouvel onglet "Chasseur" dans les statistiques d\'actions (taux de victoire selon le résultat du tir et le camp de la cible) dans',
    link: {
      mainTab: 'general',
      subTab: 'actionMeta',
      text: 'Stats Parties / Actions (Objets & Potions)'
    }
  },
  {
    version: 'v1.8.7',
    date: '02/04/2026',
    description: 'Ajout d\'un onglet "Synergies" dans les paires de joueurs : score de synergie mesurant à quel point deux joueurs performent mieux (ou moins bien) ensemble que séparément dans',
    link: {
      mainTab: 'rankings',
      subTab: 'pairing',
      text: 'Classements / Paires de Joueurs / Synergies',
      navigationState: { selectedPairingTab: 'synergies' }
    }
  },
  {
    version: 'v1.8.6',
    date: '01/04/2026',
    description: 'Ajout du détail des meilleurs et moins bons différentiel de kills (kills - morts) et des meilleurs et moins bons ratio de kills et morts par joueur dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Kills',
      navigationState: {
        selectedPlayerSelectionView: 'kills'
      }
    }
  },
  {
    version: 'v1.8.5',
    date: '30/03/2026',
    description: 'Ajout des statistiques de Parchemins par joueur : détails des effets utilisés et joueurs ciblés, avec filtre par type d\'effet (Positif/Neutre/Négatif) dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Actions',
      navigationState: {
        selectedPlayerSelectionView: 'actions'
      }
    }
  },
  {
    version: 'v1.8.4',
    date: '30/03/2026',
    description: 'Ajout de statistiques sur les Potions et les Parchemins : détails des effets utilisés et joueurs ciblés, avec filtre par type d\'effet (Positif/Neutre/Négatif) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'potionScrollStats',
      text: 'Classements / Potions & Parchemins'
    }
  },
  {
    version: 'v1.8.3',
    date: '30/03/2026',
    description: 'Nouveau classement Potions & Parchemins : classement des joueurs par potions bues, parchemins utilisés et joueurs les plus ciblés par les parchemins dans',
    link: {
      mainTab: 'rankings',
      subTab: 'potionScrollStats',
      text: 'Classements / Potions & Parchemins'
    }
  },
  {
    version: 'v1.8.2',
    date: '27/03/2026',
    description: 'Ajout de statistiques individuelles sur les couleurs jouées (fréquence et taux de victoire par couleur) dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Couleurs',
      navigationState: {
        selectedPlayerSelectionView: 'colors'
      }
    }
  },
  {
    version: 'v1.8.1',
    date: '24/03/2026',
    description: 'Ajout de statistiques sur les horaires de session (heure de début et de fin de session, en heure de Paris) dans',
    link: {
      mainTab: 'general',
      subTab: 'duration',
      text: 'Stats Parties / Durée des Parties',
      navigationState: { selectedDurationType: 'session' }
    }
  },
  {
    version: 'v1.8.0',
    date: '20/03/2026',
    description: 'Nouveau système de Succès ! 85 accomplissements permanents / 439 niveaux à débloquer avec 4 paliers (⭐/⭐⭐/⭐⭐⭐/🐺) dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueurs / Succès',
      navigationState: { selectedPlayerSelectionView: 'achievements' }
    }
  },
  {
    version: 'v1.7.15',
    date: '17/03/2026',
    description: 'Ajout des statistiques sur les Accessoires (objets permanents donnant des bonus) dans l\'historique individuel et dans l\'impact des actions sur le taux de victoire dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Actions',
      navigationState: {
        selectedPlayerSelectionView: 'actions'
      }
    }
  },
  {
    version: 'v1.7.14',
    date: '27/02/2026',
    description: 'Ajout d\'un graphique sur la répartition des éliminations par vote selon le camp (Villageois, Loup, Solo Rôles) dans',
    link: {
      mainTab: 'general',
      subTab: 'globalVoting',
      text: 'Stats Parties / Votes'
    }
  },
  {
    version: 'v1.7.13',
    date: '26/02/2026',
    description: 'Amélioration du visuel du classement mensuel : barres horizontales, et pour chaque partie ajout d\'un lien, du camp et des joueurs vainqueurs dans',
    link: {
      mainTab: 'rankings',
      subTab: 'monthlyRanking',
      text: 'Classements / Classements Mensuels'
    }
  },
  {
    version: 'v1.7.12',
    date: '24/02/2026',
    description: 'Ajout des paires d\'Agents (fréquence et taux de victoire individuel de chaque agent) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'pairing',
      text: 'Classements / Paires de Joueurs',
      navigationState: { selectedPairingTab: 'agents' }
    }
  },
  {
    version: 'v1.7.11',
    date: '20/02/2026',
    description: 'Ajout d\'un classement par taux de survie aux meetings dans',
    link: {
      mainTab: 'rankings',
      subTab: 'deathStats',
      text: 'Classements / Morts & Kills',
      navigationState: {
        selectedPlayerSelectionView: 'deaths',
        deathStatisticsState: {
          selectedCamp: 'Tous les camps',
          minGamesForAverage: 50,
          selectedView: 'meetingSurvival'
        }
      }
    }
  },
  {
    version: 'v1.7.10',
    date: '17/02/2026',
    description: 'Ajout d\'une animation partie par partie sur le classement mensuel (bouton Play pour voir l\'évolution des classements au fil du mois) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'monthlyRanking',
      text: 'Classements / Classements Mensuels'
    }
  },
  {
    version: 'v1.7.9',
    date: '13/02/2026',
    description: 'Ajout d\'un graphique sur les combinaisons de Villageois Élite (quels pouvoirs apparaissent ensemble en partie et leur taux de victoire) dans',
    link: {
      mainTab: 'general',
      subTab: 'rolesStats',
      text: 'Stats Parties / Rôles'
    }
  },
  {
    version: 'v1.7.8',
    date: '12/02/2026',
    description: 'Ajout d\'un classement mensuel par taux de victoire dans',
    link: {
      mainTab: 'rankings',
      subTab: 'playersGeneral',
      text: 'Classements / Participations & Victoires'
    }
  },
  {
    version: 'v1.7.7',
    date: '12/02/2026',
    description: 'Ajout de statistiques sur le record de loot collecté en une partie dans',
    link: {
      mainTab: 'rankings',
      subTab: 'lootStats',
      text: 'Classements / Récolte'
    }
  },
  {
    version: 'v1.7.6',
    date: '11/02/2026',
    description: 'Ajout de classements sur les actions de rôles : fréquence de transformation et comportement de détransformation des Loups, précision des tirs de Chasseur dans',
    link: {
      mainTab: 'rankings',
      subTab: 'roleActions',
      text: 'Classements / Actions des Rôles'
    }
  },
  {
    version: 'v1.7.5',
    date: '11/02/2026',
    description: 'Ajout de statistiques individuelles sur les actions Chasseur et Loup dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Actions des Rôles',
      navigationState: {
        selectedPlayerSelectionView: 'roleactions'
      }
    }
  },
  {
    version: 'v1.7.4',
    date: '05/02/2026',
    description: 'Ajout de statistiques sur les Actions en parties moddées (impact des gadgets, potions et timing de transformation des loups) dans',
    link: {
      mainTab: 'general',
      subTab: 'actionMeta',
      text: 'Stats Parties / Actions (Objets & Potions)'
    }
  },
  {
    version: 'v1.7.3',
    date: '03/02/2026',
    description: 'Ajout de deux nouvelles séries : "Série sans Survivre" (morts consécutives) et "Série Survivant" (survies consécutives) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'series',
      text: 'Classements / Séries',
      navigationState: {
        selectedSeriesType: 'deaths'
      }
    }
  },
  {
    version: 'v1.7.2',
    date: '31/01/2026',
    description: 'Ajout de statistiques sur les records de kills en une partie/nuit dans',
    link: {
      mainTab: 'rankings',
      subTab: 'deathStats',
      text: 'Classements / Morts & Kills'
    }
  },
  {
    version: 'v1.7.1',
    date: '23/01/2026',
    description: 'Ajout de titres sur la page des joueurs dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Titres',
      navigationState: {
        selectedPlayerSelectionView: 'titles'
      }
    }
  },
  {
    version: 'v1.6.6',
    date: '23/01/2026',
    description: 'Ajout de la possibilité de selectionner 2 joueurs dans',
    link: {
      mainTab: 'rankings',
      subTab: 'pairing',
      text: 'Classements / Paires de Joueurs',
    }
  },
  {
    version: 'v1.6.5',
    date: '23/01/2026',
    description: 'Ajout de statistiques sur Timings de votes (premiers / derniers voteurs) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'votingStats',
      text: 'Classements / Votes / Timing de Vote',
      navigationState: {
        votingStatsState: {
          selectedCategory: 'timing'
        }
      }
    }
  },
  {
    version: 'v1.6.4',
    date: '19/01/2026',
    description: 'Ajout d\'une page d\'évolution globale des parties (nombre de parties, taux de victoire par camp, joueurs moyens, durée) dans',
    link: {
      mainTab: 'general',
      subTab: 'evolution',
      text: 'Stats Parties / Évolution'
    }
  },
  {
    version: 'v1.6.3',
    date: '31/12/2025',
    description: 'Ajout d\'une page sur le temps de parole individuel dans',
    link: {
      mainTab: 'playerSelection',
      subTab: 'talkingTime',
      text: 'Joueur / Parole',
      navigationState: {
        selectedPlayerSelectionView: 'talkingtime'
      }
    }
  },
  {
    version: 'v1.6.2',
    date: '30/12/2025',
    description: 'Ajout d\'une page sur les données de récolte individuelle dans',
    link: {
      mainTab: 'lootStats',
      text: 'Statistiques de Récolte'
    }
  },
  {
    version: 'v1.6.1',
    date: '29/12/2025',
    description: 'Ajout d\'une page dédiée aux Clips Twitch dans',
    link: {
      mainTab: 'clips',
      text: 'Clips'
    }
  },
  {
    version: 'v1.5.3',
    date: '12/12/2025',
    description: 'Ajout du % d\'apparition par camp et rôle dans',
    link: {
      mainTab: 'rankings',
      subTab: 'campStats',
      text: 'Classements / Camps et Rôles',
    }
  },
  {
    version: 'v1.5.2',
    date: '05/12/2025',
    description: 'Ajout du détails des parties par composition Loups/Solos/Villageois dans',
    link: {
      mainTab: 'general',
      subTab: 'teamComposition',
      text: 'Stats Parties / Compositions',
    }
  },
  {
    version: 'v1.5.1',
    date: '27/11/2025',
    description: 'Ajouts des cartes de kills par joueur dans',
    link: {
      mainTab: 'playerSelection',
      subTab: 'heatmap',
      text: 'Joueur / Carte',
      navigationState: {
        selectedPlayerSelectionView: 'deathmap'
      }
    }
  },
  {
    version: 'v1.5.1',
    date: '27/11/2025',
    description: 'Ajouts des cartes de kills générales dans',
    link: {
      mainTab: 'general',
      subTab: 'heatmap',
      text: 'Stats Parties / Heatmap'
    }
  },
  {
    version: 'v1.4.4',
    date: '18/11/2025',
    description: 'Ajouts du nombre de kills dans',
    link: {
      mainTab: 'rankings',
      subTab: 'comparison',
      text: 'Classements / Face à Face'
    }
  },
  {
    version: 'v1.4.3',
    date: '14/11/2025',
    description: 'Ajouts de statistiques sur les temps de paroles (depuis la 0.215) dans',
    link: {
      mainTab: 'rankings',
      subTab: 'talkingTime',
      text: 'Classements / Temps de Parole'
    }
  },
  {
    version: 'v1.4.2',
    date: '14/11/2025',
    description: 'Ajouts de statistiques générales sur les métiers, pouvoirs et rôles secondaires dans',
    link: {
      mainTab: 'general',
      subTab: 'rolesStats',
      text: 'Stats Parties / Rôles'
    }
  },
  {
    version: 'v1.4.1',
    date: '13/11/2025',
    description: 'Ajouts de statistiques individuelles sur les métiers, pouvoirs et rôles secondaires dans',
    link: {
      mainTab: 'playerSelection',
      text: 'Joueur / Rôles',
      navigationState: {
        selectedPlayerSelectionView: 'roles'
      }
    }
  },
  {
    version: 'v1.3.15',
    date: '06/11/2025',
    description: 'Ajouts d\'une série "Rôles solo" dans',
    link: {
      mainTab: 'rankings',
      subTab: 'series',
      text: 'Classements / Séries / Rôles solo',
      navigationState: {
        selectedSeriesType: 'solo'
      }
    }
  },
  {
    version: 'v1.3.14',
    date: '05/11/2025',
    description: 'Ajouts de graphiques sur les Couleurs, dans',
    link: {
      mainTab: 'general',
      subTab: 'colorStats',
      text: 'Stats Parties / Couleurs'
    }
  },
  {
    version: 'v1.3.13',
    date: '05/11/2025',
    description: 'Amélioration de la partie Battle Royale: ajout du classement par victoire et répartition par nombre de kills du gagnant',
  },
  {
    version: 'v1.3.12',
    date: '05/11/2025',
    description: 'Ajout d\'une médaille "Bon Chasseur" et d\'un classement "Mauvais Chasseur". Gestion des kills en Chasseur sur "Idiot du Village" après la 0.202 comme "Mauvais Chasseur".',
  },
  {
    version: 'v1.3.11',
    date: '03/11/2025',
    description: 'Ajout de VODs de différents joueurs dans "Détails des Parties".',
  },
  {
    version: 'v1.3.10',
    date: '30/10/2025',
    description: 'Ajout d\'un graphique "Types de Mort les Plus Fréquents" dans "Joueur" / "Kills".\nAjout du total du temps de jeu dans "Statistiques Générales" / "Durée des Parties" et dans par joueur "Evolution".',
  },
  {
    version: 'v1.3.9',
    date: '24/10/2025',
    description: 'Dans "Evolution", ajout de la possibilité de trier par Trimestre/année et par camp.\n Dans "Classements" / "Séries", ajout d\'un bouton pour voir uniquement les séries actives ou non.',
  },
  {
    version: 'v1.3.8',
    date: '23/10/2025',
    description: 'Réorganisation des pages du joueurs : les données précédemment disponibles dans "Historique Joueur" sont maintenant disponible dans la "Joueur".\n+ Beaucoup de petites clarifications sur des titres et descriptions des graphiques.',
  },
    {
    version: 'v1.3.7',
    date: '16/10/2025',
    description: 'Ajout des joueurs les plus tués et des joueurs qui vous ont le plus tué dans l\'historique des parties d\'un joueur (dans "Joueurs" / "Historique Joueur").',
  },
  {
    version: 'v1.3.6',
    date: '15/10/2025',
    description: 'Ajout de tant attendu "Taux de Survie par Jour" (dans "Joueurs" / "Mort & Kills" / "Survie"). Et non, Ponce est loin d\'être le pire...',
  },
  {
    version: 'v1.3.5',
    date: '14/10/2025',
    description: 'Ajout de stats sur les votes (dans "Joueurs" / "Votes" et "Parties" / "Votes").',
  },
  {
    version: 'v1.3.4',
    date: '10/10/2025',
    description: 'Ajout du graphique "Série de games sans être Loup" (dans "Joueurs" / "Séries").',
  },
  {
    version: 'v1.3.3',
    date: '08/10/2025',
    description: 'Nouveau look pour la page de sélection des joueurs ! Affichage des vignettes des joueurs, avec lien Twitch et Youtube si disponibles.',
  },
  {
    version: 'v1.3.2',
    date: '08/10/2025',
    description: 'Ajout de statistiques sur la durée en "temps de jeu" (dans "Parties" / "Durée des Parties")',
  },
  {
    version: 'v1.3.1',
    date: '07/10/2025',
    description: 'Détails des bons et mauvais chasseurs (dans Joueurs / Morts & Kills)',
  },
  {
    version: 'v1.3.0',
    date: '03/10/2025',
    description: 'Nouvelle page d\'accueil avec classement globaux !\nRaccourci vers les différents graphiques depuis la page d\'accueil',
  },
  {
    version: 'v1.2.2',
    date: '01/10/2025',
    description: 'Ajout du numéro de version et de la page des changements'
  },
  {
    version: 'v1.2.1',
    date: '30/09/2025',
    description: 'Correction du camp Vaudou / Zombie dans le graphique des Kills'
  },
  {
    version: 'v1.2.0',
    date: '25/09/2025',
    description: 'Ajout des graphiques "Morts & Kills" (dans "Joueurs")'
  },
  {
    version: 'v1.1.3',
    date: '24/09/2025',
    description: 'Ajout des taux de victoire par Map dans "Joueurs" / "Historique Joueur"'
  },
  {
    version: 'v1.1.2',
    date: '22/09/2025',
    description: 'Amélioration de la lisibilité des joueurs mis en avant dans les graphiques'
  },
  {
    version: 'v1.1.1',
    date: '21/09/2025',
    description: 'Ajout des graphiques "Camp" / "Types de Victoire"'
  },
  {
    version: 'v1.1.0',
    date: '19/09/2025',
    description: 'Ajout du filtre "Joueur mis en avant", pour voir un joueur en particulier dans tous les graphiques du site. Refonte des "Paramètres" en "Filtre".'
  },
  {
    version: 'v1.0.0',
    date: '18/08/2025',
    description: 'Publication du site'
  }
];