import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import MesuresEditor from '../components/MesuresEditor'
import type { CustomMesureRow } from '../components/MesuresEditor'
import { buildMesuresPayload } from '../lib/mesures'
import type { Client, Genre } from '../types'

export default function NouveauClient() {
  const navigate = useNavigate()

  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [code, setCode] = useState('')
  const [telephone, setTelephone] = useState('')
  const [adresse, setAdresse] = useState('')
  const [genre, setGenre] = useState<Genre>('FEMME')
  const [notes, setNotes] = useState('')
  const [valeurs, setValeurs] = useState<Record<string, string>>({})
  const [custom, setCustom] = useState<CustomMesureRow[]>([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleValeurChange(key: string, value: string) {
    setValeurs((prev) => ({ ...prev, [key]: value }))
  }

  function handleCustomChange(index: number, patch: Partial<CustomMesureRow>) {
    setCustom((prev) =>
      prev.map((row, position) => (position === index ? { ...row, ...patch } : row)),
    )
  }

  function addCustom() {
    setCustom((prev) => [...prev, { nom: '', valeur: '' }])
  }

  function removeCustom(index: number) {
    setCustom((prev) => prev.filter((_, position) => position !== index))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!nom.trim()) {
      setError('Le nom est obligatoire.')
      return
    }

    setSubmitting(true)
    try {
      const client = await api<Client>('/clients', {
        method: 'POST',
        body: JSON.stringify({
          nom: nom.trim(),
          prenom: prenom.trim() || undefined,
          code: code.trim() || undefined,
          telephone: telephone.trim() || undefined,
          adresse: adresse.trim() || undefined,
          genre,
          notes: notes.trim() || undefined,
        }),
      })

      const mesures = buildMesuresPayload(genre, valeurs, custom)
      if (mesures.length > 0) {
        try {
          await api(`/clients/${client.id}/mesures`, {
            method: 'PUT',
            body: JSON.stringify(mesures),
          })
        } catch {
          // Les mesures restent modifiables depuis la fiche du client.
        }
      }

      navigate(`/clients/${client.id}`, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Enregistrement impossible')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <header className="page-header tight">
        <Link to="/clients" className="icon-btn" aria-label="Retour aux clients">
          <span className="material-symbols-outlined" aria-hidden="true">
            arrow_back
          </span>
        </Link>
        <h1 className="page-title">Nouveau client</h1>
      </header>

      <main className="page-body narrow">
        <form className="stack-lg" onSubmit={handleSubmit}>
          <section className="card stack">
            <h2 className="section-title">Informations</h2>

            {error && <p className="error-banner">{error}</p>}

            <div className="grid-2">
              <div className="field">
                <label htmlFor="client-nom">Nom</label>
                <input
                  id="client-nom"
                  className="input"
                  type="text"
                  placeholder="Ex. Mensah"
                  value={nom}
                  onChange={(event) => setNom(event.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="client-prenom">Prénom</label>
                <input
                  id="client-prenom"
                  className="input"
                  type="text"
                  placeholder="Ex. Adjoua"
                  value={prenom}
                  onChange={(event) => setPrenom(event.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="client-tel">Téléphone</label>
                <input
                  id="client-tel"
                  className="input tnum"
                  type="tel"
                  placeholder="+229 01 97 00 00 00"
                  value={telephone}
                  onChange={(event) => setTelephone(event.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="client-code">N° Code</label>
                <input
                  id="client-code"
                  className="input tnum"
                  type="text"
                  placeholder="N° de dossier"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="client-adresse">Adresse</label>
              <input
                id="client-adresse"
                className="input"
                type="text"
                placeholder="Quartier, Cotonou"
                value={adresse}
                onChange={(event) => setAdresse(event.target.value)}
              />
            </div>

            <div className="field">
              <span className="field-label">Genre</span>
              <div className="segmented" role="radiogroup" aria-label="Genre">
                <button
                  type="button"
                  role="radio"
                  aria-checked={genre === 'FEMME'}
                  className={genre === 'FEMME' ? 'active' : ''}
                  onClick={() => setGenre('FEMME')}
                >
                  Femme
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={genre === 'HOMME'}
                  className={genre === 'HOMME' ? 'active' : ''}
                  onClick={() => setGenre('HOMME')}
                >
                  Homme
                </button>
              </div>
            </div>

            <div className="field">
              <label htmlFor="client-notes">Observations</label>
              <textarea
                id="client-notes"
                className="textarea"
                rows={3}
                placeholder="Préférences de coupe, remarques..."
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>
          </section>

          <section className="stack">
            <div className="section-head">
              <div>
                <h2 className="section-title">Mesures</h2>
                <p className="muted small">
                  Renseigne seulement les mesures prises aujourd’hui.
                </p>
              </div>
              <span className="count-pill">cm</span>
            </div>

            <MesuresEditor
              genre={genre}
              valeurs={valeurs}
              onValeurChange={handleValeurChange}
              custom={custom}
              onCustomChange={handleCustomChange}
              onAddCustom={addCustom}
              onRemoveCustom={removeCustom}
            />
          </section>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
      </main>
    </>
  )
}
