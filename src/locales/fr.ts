import type { PersonListStrings } from '../i18n';

export const fr: PersonListStrings = {
  title: 'Liste des personnes',
  searchPlaceholder: 'Filtrer par nom, date ou lieu…',
  searchAriaLabel: 'Filtrer les personnes par nom, date ou lieu',
  clearSearch: 'Effacer le filtre',
  matchCount: (matched, total) => `${matched} sur ${total}`,
  totalCount: (total) => (total <= 1 ? `${total} personne` : `${total} personnes`),
  colLastName: 'Nom',
  colFirstName: 'Prénom',
  colBirthDate: 'Date de naiss.',
  colBirthPlace: 'Lieu de naiss.',
  colDeathDate: 'Date de décès',
  colDeathPlace: 'Lieu de décès',
  colNameFallback: 'Nom',
  colActions: 'Actions',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Racine',
  currentRootTitle: 'Personne racine actuelle dans le graphique',
  outsideFilterBadge: 'Hors filtre',
  outsideFilterTitle: 'La personne actuellement sélectionnée ne correspond pas au filtre actif',
  setRootAction: 'Afficher le graphique pour cette personne',
  noPeople: 'Aucune personne à afficher.',
  noMatches: 'Aucune personne ne correspond au filtre.',
  loading: 'Chargement des personnes…',
  loadError: 'Impossible de charger les personnes depuis cette source de données.',
  partialNotice: 'Affichage des profils chargés uniquement (jeu de données partiel).',
  dismissNotice: 'Fermer',
  sortAscTitle: (col) => `Trier par ${col} (croissant)`,
  sortDescTitle: (col) => `Trier par ${col} (décroissant)`,
  sectionColumns: 'Colonnes',
  sectionAppearance: 'Apparence',
  fieldColorBySex: 'Colorer par sexe',
  printSubtitle: (matched, total, query) =>
    query
      ? `${matched} sur ${total} personnes correspondant à « ${query} »`
      : total <= 1
        ? `${total} personne`
        : `${total} personnes`,
};
