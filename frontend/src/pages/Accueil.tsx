import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import CommandeCard from '../components/CommandeCard'
import { useAuth } from '../auth/useAuth'
import {
  addDaysIso,
  datePart,
  displayName,
  formatDate,
  formatFcfa,
  isLate,
  todayIso,
} from '../lib/format'
import type { DashboardData } from '../types'

export default function Accueil() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api<DashboardData>('/dashboard')
      .then((dashboard) => {
        if (!active) return
        setData(dashboard)
        setError('')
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
  }, [])

  const reload = useCallback(async () => {
    try {
      const dashboard = await api<DashboardData>('/dashboard')
      setData(dashboard)
      setError('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Chargement impossible')
    }
  }, [])

  const heure = new Date().getHours()
  const moment = heure >= 5 && heure < 12 ? 'Bonjour' : heure < 18 ? 'Bon après-midi' : 'Bonsoir'
  const prenomBrut = user?.nom.trim().split(/\s+/)[0] ?? ''
  const prenom = prenomBrut ? prenomBrut.charAt(0).toUpperCase() + prenomBrut.slice(1) : ''
  const salutation = prenom ? `${moment}, ${prenom}` : moment

  const stats = data?.stats ?? { enCours: 0, enRetard: 0, resteAEncaisser: 0 }
  const commandes = data?.commandesALivrer ?? []

  const today = todayIso()
  const weekEnd = addDaysIso(6)
  const cetteSemaine = commandes.filter((commande) => {
    const jour = datePart(commande.dateLimite)
    return jour >= today && jour <= weekEnd
  })
  const aRelancer = commandes.filter((commande) => isLate(commande.dateLimite))
  const resteSemaine = cetteSemaine.reduce(
    (total, commande) => total + Math.max(0, commande.prix - commande.avance),
    0,
  )

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">Atelier Mezura</span>
          <h1 className="page-title">{salutation}</h1>
          <p className="page-subtitle">
            Aperçu de ton atelier : commandes en cours, retards et argent à recevoir.
          </p>
        </div>
      </header>

      <main className="page-body">
        {error && <p className="error-banner">{error}</p>}

        <section className="stat-grid" aria-label="Résumé de l’atelier">
          <article className="stat-card">
            <span className="stat-label">Commandes en cours</span>
            <p className="stat-value tnum">{stats.enCours}</p>
            <span className="stat-hint">à réaliser</span>
          </article>
          <article className="stat-card danger">
            <span className="stat-label">En retard</span>
            <p className="stat-value tnum">{stats.enRetard}</p>
            <span className="stat-hint">date limite passée</span>
          </article>
          <article className="stat-card">
            <span className="stat-label">Reste à encaisser</span>
            <p className="stat-value money tnum">{formatFcfa(stats.resteAEncaisser)}</p>
            <span className="stat-hint">sur les commandes en cours</span>
          </article>
        </section>

        <section className="card week-card">
          <div className="week-head">
            <span className="material-symbols-outlined" aria-hidden="true">
              event_upcoming
            </span>
            <div>
              <h2 className="section-title">Cette semaine</h2>
              <p className="muted small">Livraisons prévues dans les 7 prochains jours.</p>
            </div>
          </div>
          <div className="week-grid">
            <div className="week-item">
              <span className="stat-label">Livraisons</span>
              <p className="week-value tnum">{cetteSemaine.length}</p>
            </div>
            <div className="week-item">
              <span className="stat-label">À encaisser</span>
              <p className="week-value money tnum">{formatFcfa(resteSemaine)}</p>
            </div>
          </div>
        </section>

        <section className="stack">
          <div className="section-head">
            <div>
              <h2 className="section-title">À relancer</h2>
              <p className="section-subtitle">Commandes dont la date limite est passée.</p>
            </div>
            <span className="count-pill tnum">{aRelancer.length}</span>
          </div>

          {aRelancer.length === 0 ? (
            <div className="card empty compact">
              <span className="material-symbols-outlined" aria-hidden="true">
                task_alt
              </span>
              <p className="empty-title">Aucun retard</p>
              <p className="empty-text">Toutes les commandes sont dans les temps.</p>
            </div>
          ) : (
            <div className="stack">
              {aRelancer.map((commande) => (
                <div className="card relance-row" key={commande.id}>
                  <div className="relance-main">
                    <Link className="relance-name" to={`/clients/${commande.clientId}`}>
                      {displayName(commande.client)}
                    </Link>
                    <p className="relance-sub">
                      {commande.habit} · {formatDate(commande.dateLimite)}
                    </p>
                    <span className="muted small tnum">
                      Reste {formatFcfa(Math.max(0, commande.prix - commande.avance))}
                    </span>
                  </div>
                  <div className="relance-actions">
                    {commande.client.telephone && (
                      <a
                        className="icon-btn"
                        href={`tel:${commande.client.telephone.replace(/\s/g, '')}`}
                        aria-label={`Appeler ${displayName(commande.client)}`}
                      >
                        <span className="material-symbols-outlined" aria-hidden="true">
                          call
                        </span>
                      </a>
                    )}
                    <Link
                      className="icon-btn"
                      to={`/clients/${commande.clientId}`}
                      aria-label="Voir la fiche"
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">
                        chevron_right
                      </span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="stack">
          <div className="section-head">
            <div>
              <h2 className="section-title">Commandes à livrer</h2>
              <p className="section-subtitle">Urgentes et dates proches en premier.</p>
            </div>
            <span className="muted small tnum">
              {commandes.length} {commandes.length > 1 ? 'commandes' : 'commande'}
            </span>
          </div>

          {loading ? (
            <div className="empty">
              <span className="spinner" aria-hidden="true" />
              <p className="empty-text">Chargement…</p>
            </div>
          ) : commandes.length === 0 ? (
            <div className="card empty">
              <span className="material-symbols-outlined" aria-hidden="true">
                checkroom
              </span>
              <p className="empty-title">Aucune commande pour l’instant</p>
              <p className="empty-text">Ajoute un client, puis sa première commande.</p>
              <Link className="btn btn-primary btn-sm" to="/clients/nouveau">
                Ajouter un client
              </Link>
            </div>
          ) : (
            <div className="stack">
              {commandes.map((commande) => (
                <CommandeCard
                  key={commande.id}
                  commande={commande}
                  showClient
                  onChanged={() => {
                    void reload()
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <div className="fab-wrap">
        <Link className="fab" to="/clients/nouveau" aria-label="Ajouter un client">
          <span className="material-symbols-outlined" aria-hidden="true">
            add
          </span>
        </Link>
      </div>
    </>
  )
}
