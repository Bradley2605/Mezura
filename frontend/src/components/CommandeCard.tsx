import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import { displayName, formatDate, formatFcfa, isLate } from '../lib/format'
import type { Commande } from '../types'

type Props = {
  commande: Commande
  showClient?: boolean
  onEdit?: (commande: Commande) => void
  onChanged: () => void
}

export default function CommandeCard({
  commande,
  showClient = false,
  onEdit,
  onChanged,
}: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const late = commande.statut === 'EN_COURS' && isLate(commande.dateLimite)
  const reste = Math.max(0, commande.prix - commande.avance)

  async function markLivree() {
    setBusy(true)
    setError('')
    try {
      await api(`/commandes/${commande.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ statut: 'LIVREE' }),
      })
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Mise à jour impossible')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!window.confirm(`Supprimer la commande « ${commande.habit} » ?`)) {
      return
    }

    setBusy(true)
    setError('')
    try {
      await api(`/commandes/${commande.id}`, { method: 'DELETE' })
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Suppression impossible')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="order-card">
      <div className="order-head">
        <div>
          {showClient ? (
            <>
              <Link className="order-client" to={`/clients/${commande.clientId}`}>
                {displayName(commande.client)}
              </Link>
              <p className="order-habit">{commande.habit}</p>
            </>
          ) : (
            <p className="order-client">{commande.habit}</p>
          )}
        </div>
        <div className="order-badges">
          {commande.statut === 'LIVREE' && <span className="pill">Livrée</span>}
          {commande.urgent && commande.statut === 'EN_COURS' && (
            <span className="badge-urgent">Urgent</span>
          )}
          {late && <span className="badge-urgent">En retard</span>}
        </div>
      </div>

      <div className="order-money">
        <span className="muted small tnum">Prix {formatFcfa(commande.prix)}</span>
        <span className="muted small tnum">Avance {formatFcfa(commande.avance)}</span>
        <strong className="small tnum">Reste {formatFcfa(reste)}</strong>
      </div>

      <div className="order-foot">
        <span className={`order-date${late ? ' late' : ''}`}>
          <span className="material-symbols-outlined" aria-hidden="true">
            calendar_today
          </span>
          {formatDate(commande.dateLimite)}
        </span>
        <span className="order-price">{formatFcfa(commande.prix)}</span>
      </div>

      <div className="order-actions">
        {commande.statut === 'EN_COURS' && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={markLivree} disabled={busy}>
            <span className="material-symbols-outlined" aria-hidden="true">
              check
            </span>
            Livrée
          </button>
        )}
        {onEdit && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(commande)} disabled={busy}>
            Modifier
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-sm danger-text"
          onClick={remove}
          disabled={busy}
        >
          Supprimer
        </button>
      </div>

      {error && <p className="error-text small">{error}</p>}
    </article>
  )
}
