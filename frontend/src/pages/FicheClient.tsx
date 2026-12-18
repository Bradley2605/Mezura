import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import CommandeCard from '../components/CommandeCard'
import MesuresEditor from '../components/MesuresEditor'
import type { CustomMesureRow } from '../components/MesuresEditor'
import { CATEGORIE_LABEL, mesureKey } from '../constants/mesures'
import { displayName } from '../lib/format'
import { buildMesuresPayload } from '../lib/mesures'
import type { CategorieMesure, Client, Commande, Genre, Mesure } from '../types'

const CATEGORIES: CategorieMesure[] = ['CORSAGE', 'JUPE', 'PANTALON', 'AUTRE']

type InfoForm = {
  nom: string
  prenom: string
  code: string
  telephone: string
  adresse: string
  genre: Genre
  notes: string
}

function initials(nom: string) {
  return nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export default function FicheClient() {
  const { id } = useParams()
  const navigate = useNavigate()
  const clientId = Number(id)

  const [client, setClient] = useState<Client | null>(null)
  const [mesures, setMesures] = useState<Mesure[]>([])
  const [commandes, setCommandes] = useState<Commande[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editing, setEditing] = useState(false)
  const [valeurs, setValeurs] = useState<Record<string, string>>({})
  const [custom, setCustom] = useState<CustomMesureRow[]>([])
  const [saving, setSaving] = useState(false)
  const [mesureError, setMesureError] = useState('')

  const [info, setInfo] = useState<InfoForm>({
    nom: '',
    prenom: '',
    code: '',
    telephone: '',
    adresse: '',
    genre: 'FEMME',
    notes: '',
  })
  const [infoSaving, setInfoSaving] = useState(false)
  const [infoError, setInfoError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true

    Promise.all([
      api<Client>(`/clients/${clientId}`),
      api<Mesure[]>(`/clients/${clientId}/mesures`),
      api<Commande[]>('/commandes'),
    ])
      .then(([clientData, mesuresData, allCommandes]) => {
        if (!active) return
        setClient(clientData)
        setMesures(mesuresData)
        setCommandes(allCommandes.filter((commande) => commande.clientId === clientId))
        setInfo({
          nom: clientData.nom,
          prenom: clientData.prenom ?? '',
          code: clientData.code ?? '',
          telephone: clientData.telephone ?? '',
          adresse: clientData.adresse ?? '',
          genre: clientData.genre,
          notes: clientData.notes ?? '',
        })
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Chargement impossible')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [clientId])

  const refreshCommandes = useCallback(async () => {
    try {
      const all = await api<Commande[]>('/commandes')
      setCommandes(all.filter((commande) => commande.clientId === clientId))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Chargement impossible')
    }
  }, [clientId])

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

  function startEditing() {
    const nextValeurs: Record<string, string> = {}
    const nextCustom: CustomMesureRow[] = []

    for (const mesure of mesures) {
      if (mesure.categorie === 'AUTRE') {
        nextCustom.push({ nom: mesure.nom, valeur: String(mesure.valeur) })
      } else {
        nextValeurs[mesureKey(mesure.categorie, mesure.nom)] = String(mesure.valeur)
      }
    }

    setValeurs(nextValeurs)
    setCustom(nextCustom)
    setMesureError('')
    setEditing(true)
  }

  async function saveMesures() {
    if (!client) {
      return
    }

    setSaving(true)
    setMesureError('')
    try {
      const payload = buildMesuresPayload(client.genre, valeurs, custom)
      if (payload.length > 0) {
        await api(`/clients/${client.id}/mesures`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      }

      const kept = new Set(payload.map((mesure) => mesureKey(mesure.categorie, mesure.nom)))
      const removed = mesures.filter(
        (mesure) => !kept.has(mesureKey(mesure.categorie, mesure.nom)),
      )
      await Promise.all(
        removed.map((mesure) =>
          api(`/clients/${client.id}/mesures/${mesure.id}`, { method: 'DELETE' }),
        ),
      )

      const fresh = await api<Mesure[]>(`/clients/${client.id}/mesures`)
      setMesures(fresh)
      setEditing(false)
    } catch (err) {
      setMesureError(err instanceof ApiError ? err.message : 'Enregistrement impossible')
    } finally {
      setSaving(false)
    }
  }

  async function deleteMesure(mesure: Mesure) {
    if (!client) {
      return
    }
    if (!window.confirm(`Supprimer la mesure « ${mesure.nom} » ?`)) {
      return
    }

    setMesureError('')
    try {
      await api(`/clients/${client.id}/mesures/${mesure.id}`, { method: 'DELETE' })
      setMesures((prev) => prev.filter((item) => item.id !== mesure.id))
    } catch (err) {
      setMesureError(err instanceof ApiError ? err.message : 'Suppression impossible')
    }
  }

  async function saveInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!client) {
      return
    }
    if (!info.nom.trim()) {
      setInfoError('Le nom est obligatoire.')
      return
    }

    setInfoSaving(true)
    setInfoError('')
    try {
      const updated = await api<Client>(`/clients/${client.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          nom: info.nom.trim(),
          prenom: info.prenom.trim(),
          code: info.code.trim(),
          telephone: info.telephone.trim(),
          adresse: info.adresse.trim(),
          genre: info.genre,
          notes: info.notes.trim(),
        }),
      })
      setClient(updated)
      setInfo({
        nom: updated.nom,
        prenom: updated.prenom ?? '',
        code: updated.code ?? '',
        telephone: updated.telephone ?? '',
        adresse: updated.adresse ?? '',
        genre: updated.genre,
        notes: updated.notes ?? '',
      })
    } catch (err) {
      setInfoError(err instanceof ApiError ? err.message : 'Enregistrement impossible')
    } finally {
      setInfoSaving(false)
    }
  }

  async function deleteClient() {
    if (!client) {
      return
    }
    if (
      !window.confirm(
        `Supprimer ${displayName(client)} ainsi que ses mesures et commandes ?`,
      )
    ) {
      return
    }

    setDeleting(true)
    setError('')
    try {
      await api(`/clients/${client.id}`, { method: 'DELETE' })
      navigate('/clients', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Suppression impossible')
      setDeleting(false)
    }
  }

  return (
    <>
      <header className="detail-header">
        <Link to="/clients" className="icon-btn" aria-label="Retour aux clients">
          <span className="material-symbols-outlined" aria-hidden="true">
            arrow_back
          </span>
        </Link>
      </header>

      <main className="page-body narrow">
        {error && <p className="error-banner">{error}</p>}

        {loading ? (
          <div className="empty">
            <span className="spinner" aria-hidden="true" />
            <p className="empty-text">Chargement…</p>
          </div>
        ) : !client ? (
          <div className="empty">
            <span className="material-symbols-outlined" aria-hidden="true">
              person_off
            </span>
            <p className="empty-title">Client introuvable</p>
            <Link className="btn btn-primary btn-sm" to="/clients">
              Retour aux clients
            </Link>
          </div>
        ) : (
          <div className="stack-lg">
            <section className="identity">
              <div className="avatar-lg">{initials(displayName(client))}</div>
              <div>
                <h1 className="identity-name">{displayName(client)}</h1>
                {client.code && <p className="identity-code">Dossier {client.code}</p>}
                {client.telephone && (
                  <a
                    className="identity-phone"
                    href={`tel:${client.telephone.replace(/\s/g, '')}`}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      call
                    </span>
                    {client.telephone}
                  </a>
                )}
              </div>
            </section>

            <section className="card stack">
              <h2 className="section-title">Informations</h2>
              <p className="small">
                <span className="muted">Genre : </span>
                {client.genre === 'HOMME' ? 'Homme' : 'Femme'}
              </p>
              {client.adresse && (
                <p className="small">
                  <span className="muted">Adresse : </span>
                  {client.adresse}
                </p>
              )}
              {client.notes && (
                <p className="small">
                  <span className="muted">Observations : </span>
                  {client.notes}
                </p>
              )}
              {!client.adresse && !client.notes && (
                <p className="muted small">Aucune information complémentaire.</p>
              )}
            </section>

            <details className="card info-edit">
              <summary>Modifier les informations</summary>
              <form className="stack" onSubmit={saveInfo}>
                {infoError && <p className="error-banner">{infoError}</p>}

                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="edit-nom">Nom</label>
                    <input
                      id="edit-nom"
                      className="input"
                      type="text"
                      value={info.nom}
                      onChange={(event) => setInfo({ ...info, nom: event.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="edit-prenom">Prénom</label>
                    <input
                      id="edit-prenom"
                      className="input"
                      type="text"
                      value={info.prenom}
                      onChange={(event) => setInfo({ ...info, prenom: event.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="edit-tel">Téléphone</label>
                    <input
                      id="edit-tel"
                      className="input tnum"
                      type="tel"
                      value={info.telephone}
                      onChange={(event) => setInfo({ ...info, telephone: event.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="edit-code">N° Code</label>
                    <input
                      id="edit-code"
                      className="input tnum"
                      type="text"
                      value={info.code}
                      onChange={(event) => setInfo({ ...info, code: event.target.value })}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="edit-adresse">Adresse</label>
                  <input
                    id="edit-adresse"
                    className="input"
                    type="text"
                    value={info.adresse}
                    onChange={(event) => setInfo({ ...info, adresse: event.target.value })}
                  />
                </div>

                <div className="field">
                  <span className="field-label">Genre</span>
                  <div className="segmented" role="radiogroup" aria-label="Genre">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={info.genre === 'FEMME'}
                      className={info.genre === 'FEMME' ? 'active' : ''}
                      onClick={() => setInfo({ ...info, genre: 'FEMME' })}
                    >
                      Femme
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={info.genre === 'HOMME'}
                      className={info.genre === 'HOMME' ? 'active' : ''}
                      onClick={() => setInfo({ ...info, genre: 'HOMME' })}
                    >
                      Homme
                    </button>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="edit-notes">Observations</label>
                  <textarea
                    id="edit-notes"
                    className="textarea"
                    rows={3}
                    value={info.notes}
                    onChange={(event) => setInfo({ ...info, notes: event.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={infoSaving}>
                  {infoSaving ? 'Enregistrement…' : 'Enregistrer les informations'}
                </button>
              </form>
            </details>

            <section className="stack">
              <div className="section-head">
                <h2 className="section-title">Mesures</h2>
                <span className="muted small">En cm</span>
              </div>

              {mesureError && <p className="error-banner">{mesureError}</p>}

              {editing ? (
                <div className="stack">
                  <MesuresEditor
                    genre={client.genre}
                    valeurs={valeurs}
                    onValeurChange={handleValeurChange}
                    custom={custom}
                    onCustomChange={handleCustomChange}
                    onAddCustom={addCustom}
                    onRemoveCustom={removeCustom}
                  />
                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setEditing(false)}
                      disabled={saving}
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={saveMesures}
                      disabled={saving}
                    >
                      {saving ? 'Enregistrement…' : 'Enregistrer'}
                    </button>
                  </div>
                </div>
              ) : mesures.length === 0 ? (
                <div className="card empty">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    straighten
                  </span>
                  <p className="empty-title">Aucune mesure enregistrée</p>
                  <p className="empty-text">Saisis les mesures de ce client.</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={startEditing}>
                    Saisir les mesures
                  </button>
                </div>
              ) : (
                <div className="stack">
                  {CATEGORIES.map((categorie) => {
                    const liste = mesures.filter(
                      (mesure) => mesure.categorie === categorie,
                    )
                    if (liste.length === 0) {
                      return null
                    }
                    return (
                      <div className="card measure-group" key={categorie}>
                        <h3 className="measure-group-title">{CATEGORIE_LABEL[categorie]}</h3>
                        <div className="measure-list">
                          {liste.map((mesure) => (
                            <div className="measure-row" key={mesure.id}>
                              <span className="measure-name">{mesure.nom}</span>
                              <span className="measure-row-right">
                                <span className="measure-value tnum">{mesure.valeur} cm</span>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn-sm"
                                  aria-label={`Supprimer ${mesure.nom}`}
                                  onClick={() => deleteMesure(mesure)}
                                >
                                  <span className="material-symbols-outlined" aria-hidden="true">
                                    delete
                                  </span>
                                </button>
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                  <button
                    type="button"
                    className="btn btn-secondary btn-block"
                    onClick={startEditing}
                  >
                    Modifier les mesures
                  </button>
                </div>
              )}
            </section>

            <section className="stack">
              <div className="section-head">
                <h2 className="section-title">Commandes</h2>
                <Link className="btn btn-ghost btn-sm" to={`/commandes?client=${client.id}`}>
                  <span className="material-symbols-outlined" aria-hidden="true">
                    add
                  </span>
                  Nouvelle
                </Link>
              </div>

              {commandes.length === 0 ? (
                <div className="card empty">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    checkroom
                  </span>
                  <p className="empty-title">Aucune commande</p>
                  <p className="empty-text">Crée la première commande de ce client.</p>
                </div>
              ) : (
                <div className="stack">
                  {commandes.map((commande) => (
                    <CommandeCard
                      key={commande.id}
                      commande={commande}
                      onChanged={refreshCommandes}
                      onEdit={(item) => navigate(`/commandes?edit=${item.id}`)}
                    />
                  ))}
                </div>
              )}
            </section>

            <button
              type="button"
              className="btn btn-ghost btn-block danger-text"
              onClick={deleteClient}
              disabled={deleting}
            >
              {deleting ? 'Suppression…' : 'Supprimer ce client'}
            </button>
          </div>
        )}
      </main>
    </>
  )
}
