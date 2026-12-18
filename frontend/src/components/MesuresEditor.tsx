import {
  CATEGORIES_FEMME,
  CATEGORIE_LABEL,
  MESURES_FEMME,
  mesureKey,
} from '../constants/mesures'
import type { Genre, CategorieMesure } from '../types'

export type CustomMesureRow = {
  nom: string
  valeur: string
}

type Props = {
  genre: Genre
  valeurs: Record<string, string>
  onValeurChange: (key: string, value: string) => void
  custom: CustomMesureRow[]
  onCustomChange: (index: number, patch: Partial<CustomMesureRow>) => void
  onAddCustom: () => void
  onRemoveCustom: (index: number) => void
}

function ChampsMesure({
  categorie,
  valeurs,
  onValeurChange,
}: {
  categorie: (typeof CATEGORIES_FEMME)[number]
  valeurs: Record<string, string>
  onValeurChange: (key: string, value: string) => void
}) {
  return (
    <div className="measure-edit-list">
      {MESURES_FEMME[categorie].map((nom) => {
        const key = mesureKey(categorie as CategorieMesure, nom)
        return (
          <label className="measure-edit-row" key={key}>
            <span className="measure-name">{nom}</span>
            <span className="input-suffix measure-input">
              <input
                className="input tnum"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0"
                placeholder="—"
                value={valeurs[key] ?? ''}
                onChange={(event) => onValeurChange(key, event.target.value)}
              />
              <span className="suffix">cm</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}

export default function MesuresEditor({
  genre,
  valeurs,
  onValeurChange,
  custom,
  onCustomChange,
  onAddCustom,
  onRemoveCustom,
}: Props) {
  return (
    <div className="stack">
      {genre === 'FEMME' &&
        CATEGORIES_FEMME.map((categorie) => (
          <details className="card measure-section" key={categorie}>
            <summary>
              <span className="measure-summary-title">
                {CATEGORIE_LABEL[categorie]}
              </span>
              <span className="muted small">
                {MESURES_FEMME[categorie].length} mesures
              </span>
            </summary>
            <ChampsMesure
              categorie={categorie}
              valeurs={valeurs}
              onValeurChange={onValeurChange}
            />
          </details>
        ))}

      <section className="card stack">
        <div className="section-head">
          <div>
            <h2 className="section-title">Autre</h2>
            <p className="muted small">Mesures hors formulaire.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onAddCustom}>
            <span className="material-symbols-outlined" aria-hidden="true">
              add
            </span>
            Ajouter
          </button>
        </div>

        {custom.length === 0 ? (
          <p className="muted small">Aucune mesure personnalisée.</p>
        ) : (
          custom.map((row, index) => (
            <div className="custom-measure-row" key={index}>
              <input
                className="input"
                type="text"
                placeholder="Nom de la mesure"
                value={row.nom}
                onChange={(event) => onCustomChange(index, { nom: event.target.value })}
              />
              <span className="input-suffix measure-input">
                <input
                  className="input tnum"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  placeholder="—"
                  value={row.valeur}
                  onChange={(event) => onCustomChange(index, { valeur: event.target.value })}
                />
                <span className="suffix">cm</span>
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Supprimer la mesure"
                onClick={() => onRemoveCustom(index)}
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  )
}
