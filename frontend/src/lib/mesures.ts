import { CATEGORIES_FEMME, MESURES_FEMME, mesureKey } from '../constants/mesures'
import type { CategorieMesure, Genre } from '../types'

export type MesurePayload = {
  categorie: CategorieMesure
  nom: string
  valeur: number
}

function parseValeur(raw?: string): number | null {
  if (raw === undefined || raw.trim() === '') {
    return null
  }

  const value = Number(raw.replace(',', '.'))
  return Number.isFinite(value) ? value : null
}

export function buildMesuresPayload(
  genre: Genre,
  valeurs: Record<string, string>,
  custom: { nom: string; valeur: string }[],
): MesurePayload[] {
  const payload: MesurePayload[] = []

  if (genre === 'FEMME') {
    for (const categorie of CATEGORIES_FEMME) {
      for (const nom of MESURES_FEMME[categorie]) {
        const valeur = parseValeur(valeurs[mesureKey(categorie, nom)])
        if (valeur !== null) {
          payload.push({ categorie, nom, valeur })
        }
      }
    }
  }

  for (const row of custom) {
    const nom = row.nom.trim()
    const valeur = parseValeur(row.valeur)
    if (nom && valeur !== null) {
      payload.push({ categorie: 'AUTRE', nom, valeur })
    }
  }

  return payload
}
