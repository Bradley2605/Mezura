import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import CommandeCard from '../components/CommandeCard'
import { displayName, toDateInput } from '../lib/format'
import type { Client, Commande } from '../types'

type Onglet = 'en-cours' | 'livrees'

type FormState = {
  clientId: string
  habit: string
  prix: string
  avance: string
  dateLimite: string
  urgent: boolean
}

const EMPTY_FORM: FormState = {
  clientId: '',
  habit: '',
  prix: '',
  avance: '',
  dateLimite: '',
  urgent: false,
}

export default function Commandes() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [onglet, setOnglet] = useState<Onglet>('en-cours')
  const [commandes, setCommandes] = useState<Commande[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const clientParam = searchParams.get('client')
  const editParam = searchParams.get('edit')

  useEffect(() => {
    let active = true

    Promise.all([api<Commande[]>('/commandes'), api<Client[]>('/clients')])
      .then(([all, clientsData]) => {
        if (!active) return
        setCommandes(all)
        setClients(clientsData)

        if (editParam) {
          const commande = all.find((item) => String(item.id) === editParam)
          if (commande) {
            setForm({
              clientId: String(commande.clientId),
              habit: commande.habit,
              prix: String(commande.prix),
              avance: String(commande.avance),
              dateLimite: toDateInput(commande.dateLimite),
              urgent: commande.urgent,
            })
            setEditingId(commande.id)
            setFormError('')
            setFormOpen(true)
          }
          return
        }

        if (clientParam && clientsData.some((client) => String(client.id) === clientParam)) {
          setForm({ ...EMPTY_FORM, clientId: clientParam })
          setEditingId(null)
          setFormError('')
          setFormOpen(true)
        }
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
  }, [editParam, clientParam])

  const reload = useCallback(async () => {
    try {
      const [all, clientsData] = await Promise.all([
        api<Commande[]>('/commandes'),
        api<Client[]>('/clients'),
      ])
      setCommandes(all)
      setClients(clientsData)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Chargement impossible')
    }
  }, [])

  function clearParams() {
    if (searchParams.has('client') || searchParams.has('edit')) {
      setSearchParams({}, { replace: true })
    }
  }

  function openNew() {
    clearParams()
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  function openEdit(commande: Commande) {
    clearParams()
    setEditingId(commande.id)
    setForm({
      clientId: String(commande.clientId),
      habit: commande.habit,
      prix: String(commande.prix),
      avance: String(commande.avance),
      dateLimite: toDateInput(commande.dateLimite),
      urgent: commande.urgent,
    })
    setFormError('')
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeForm() {
    clearParams()
    setFormOpen(false)
    setEditingId(null)
    setFormError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    if (!form.clientId) {
      setFormError('Choisis un client.')
      return
    }
    if (!form.habit.trim()) {
      setFormError("L'habit est obligatoire.")
      return
    }
    if (form.prix.trim() === '' || Number.isNaN(Number(form.prix))) {
      setFormError('Le prix est invalide.')
      return
    }
    if (form.avance.trim() !== '' && Number.isNaN(Number(form.avance))) {
      setFormError("L'avance est invalide.")
      return
    }
    if (!form.dateLimite) {
      setFormError('La date limite est obligatoire.')
      return
    }

    const body = JSON.stringify({
      clientId: Number(form.clientId),
      habit: form.habit.trim(),
      prix: Number(form.prix),
      avance: form.avance.trim() === '' ? 0 : Number(form.avance),
      dateLimite: form.dateLimite,
      urgent: form.urgent,
    })

    setSaving(true)
    try {
      if (editingId) {
        await api(`/commandes/${editingId}`, { method: 'PATCH', body })
      } else {
        await api('/commandes', { method: 'POST', body })
      }
      await reload()
      closeForm()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Enregistrement impossible')
    } finally {
      setSaving(false)
    }
  }

  const filtered = commandes.filter((commande) =>
    onglet === 'en-cours'
      ? commande.statut === 'EN_COURS'
      : commande.statut === 'LIVREE',
  )
  const enCoursCount = commandes.filter((commande) => commande.statut === 'EN_COURS').length
  const livreesCount = commandes.length - enCoursCount

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">Suivi atelier</span>
          <h1 className="page-title">Commandes</h1>
        </div>
        <span className="count-pill tnum">
          {commandes.length} {commandes.length > 1 ? 'commandes' : 'commande'}
        </span>
      </header>

      <main className="page-body">
        <div className="segmented" role="tablist" aria-label="Statut des commandes">
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'en-cours'}
            className={onglet === 'en-cours' ? 'active' : ''}
            onClick={() => setOnglet('en-cours')}
          >
            En cours ({enCoursCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'livrees'}
            className={onglet === 'livrees' ? 'active' : ''}
            onClick={() => setOnglet('livrees')}
          >
            Livrées ({livreesCount})
          </button>
        </div>

        {error && <p className="error-banner">{error}</p>}

        {!formOpen && (
          <button type="button" className="btn btn-primary btn-block" onClick={openNew}>
            <span className="material-symbols-outlined" aria-hidden="true">
              add
            </span>
            Nouvelle commande
          </button>
        )}

        {formOpen && clients.length === 0 ? (
          <div className="card empty">
            <span className="material-symbols-outlined" aria-hidden="true">
              person_add
            </span>
            <p className="empty-title">Aucun client</p>
            <p className="empty-text">Ajoute d’abord un client pour créer une commande.</p>
            <Link className="btn btn-primary btn-sm" to="/clients/nouveau">
              Ajouter un client
            </Link>
          </div>
        ) : formOpen ? (
          <section className="card stack">
            <div className="section-head">
              <h2 className="section-title">
                {editingId ? 'Modifier la commande' : 'Nouvelle commande'}
              </h2>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                onClick={closeForm}
                aria-label="Fermer"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {formError && <p className="error-banner">{formError}</p>}

            <form className="stack" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="cmd-client">Client</label>
                <select
                  id="cmd-client"
                  className="select"
                  value={form.clientId}
                  onChange={(event) => setForm({ ...form, clientId: event.target.value })}
                  required
                >
                  <option value="">Choisir un client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {displayName(client)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="cmd-habit">Habit / modèle</label>
                <input
                  id="cmd-habit"
                  className="input"
                  type="text"
                  placeholder="Ex. Robe de cérémonie"
                  value={form.habit}
                  onChange={(event) => setForm({ ...form, habit: event.target.value })}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="field">
                  <label htmlFor="cmd-prix">Prix (FCFA)</label>
                  <input
                    id="cmd-prix"
                    className="input tnum"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={form.prix}
                    onChange={(event) => setForm({ ...form, prix: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="cmd-avance">Avance (FCFA)</label>
                  <input
                    id="cmd-avance"
                    className="input tnum"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={form.avance}
                    onChange={(event) => setForm({ ...form, avance: event.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="cmd-date">Date limite</label>
                <input
                  id="cmd-date"
                  className="input"
                  type="date"
                  value={form.dateLimite}
                  onChange={(event) => setForm({ ...form, dateLimite: event.target.value })}
                  required
                />
              </div>

              <div className="switch-row">
                <div>
                  <p className="switch-label">Urgent</p>
                  <p className="switch-sub">À traiter en priorité.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.urgent}
                  aria-label="Marquer comme urgente"
                  className={`switch${form.urgent ? ' on' : ''}`}
                  onClick={() => setForm({ ...form, urgent: !form.urgent })}
                >
                  <span className="knob" />
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
                {saving
                  ? 'Enregistrement…'
                  : editingId
                    ? 'Enregistrer les modifications'
                    : 'Créer la commande'}
              </button>
            </form>
          </section>
        ) : null}

        {loading ? (
          <div className="empty">
            <span className="spinner" aria-hidden="true" />
            <p className="empty-text">Chargement…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card empty">
            <span className="material-symbols-outlined" aria-hidden="true">
              {onglet === 'en-cours' ? 'checkroom' : 'check_circle'}
            </span>
            <p className="empty-title">
              {onglet === 'en-cours' ? 'Aucune commande en cours' : 'Aucune commande livrée'}
            </p>
            <p className="empty-text">
              {onglet === 'en-cours'
                ? 'Crée une commande pour la suivre ici.'
                : 'Les commandes livrées apparaîtront ici.'}
            </p>
          </div>
        ) : (
          <div className="stack">
            {filtered.map((commande) => (
              <CommandeCard
                key={commande.id}
                commande={commande}
                showClient
                onChanged={() => {
                  void reload()
                }}
                onEdit={openEdit}
              />
            ))}
          </div>
        )}
      </main>
    </>
  )
}
