import type { CategorieMesure } from '../types'

export const MESURES_FEMME: Record<
  Exclude<CategorieMesure, 'AUTRE'>,
  readonly string[]
> = {
  CORSAGE: [
    'Tour de tête',
    "Tour d'encolure",
    'Tour de buste',
    'Tour de poitrine',
    'Tour de sous seins',
    'Tour de taille',
    'Tour de petite hanche',
    'Tour de bassin',
    'Tour de bras',
    'Tour de poignet',
    'Carrure devant',
    'Carrure dos',
    'Larg. demi dos',
    'Montant dos',
    'Larg. épaule',
    'Écartement seins',
    'Long. poitrine',
    'Long. sous seins',
    'Long. taille devant',
    'Long. taille dos',
    'Long. bras',
    'Long. corsage (chemise)',
    'Long. robe',
  ],
  JUPE: [
    'Tour de taille',
    'Tour de bassin',
    'Hauteur genou',
    'Hauteur bassin',
    'Hauteur total jupe',
  ],
  PANTALON: [
    'Tour de ceinture',
    'Tour de bassin',
    'Tour de cuisse',
    'Tour de genou',
    'Tour de cheville',
    'Bas du pantalon',
    'Hauteur du bassin',
    'Longueur genou',
    "Long. d'entre-jambe",
    'Long. total pantalon',
    'Long. fourche',
  ],
}

export const CATEGORIES_FEMME = ['CORSAGE', 'JUPE', 'PANTALON'] as const

export const CATEGORIE_LABEL: Record<CategorieMesure, string> = {
  CORSAGE: 'Corsage',
  JUPE: 'Jupe',
  PANTALON: 'Pantalon',
  AUTRE: 'Autre',
}

export function mesureKey(categorie: CategorieMesure, nom: string) {
  return `${categorie}::${nom}`
}
