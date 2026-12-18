import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Client } from '../types'

function initials(nom: string) {
  return nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api<Client[]>('/clients')
      .then(setClients)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Chargement impossible'))
      .finally(() => setLoading(false))
  }, [])

  const query = search.trim().toLowerCase()
  const filtered = query
    ? clients.filter(
        (client) =>
          client.nom.toLowerCase().includes(query) || (client.telephone ?? '').includes(query),
      )
    : clients

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">Répertoire</span>
          <h1 className="page-title">Clients</h1>
        </div>
        <span className="count-pill tnum">
          {clients.length} {clients.length > 1 ? 'clients' : 'client'}
        </span>
      </header>

      <main className="page-body">
        <div className="search">
          <span className="material-symbols-outlined" aria-hidden="true">
            search
          </span>
          <input
            className="input"
            type="search"
            aria-label="Rechercher un client"
            placeholder="Rechercher un nom ou téléphone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {error && <p className="error-banner">{error}</p>}

        {loading ? (
          <div className="empty">
            <span className="spinner" aria-hidden="true" />
            <p className="empty-text">Chargement…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <span className="material-symbols-outlined" aria-hidden="true">
              group
            </span>
            <p className="empty-title">
              {clients.length === 0 ? 'Aucun client pour l’instant' : 'Aucun résultat'}
            </p>
            <p className="empty-text">
              {clients.length === 0
                ? 'Ajoute ta première cliente avec le bouton +.'
                : 'Essaie un autre nom ou numéro.'}
            </p>
          </div>
        ) : (
          <section className="client-list" aria-label="Liste des clients">
            {filtered.map((client, index) => (
              <Link key={client.id} to={`/clients/${client.id}`} className="card client-card">
                <div className="client-left">
                  <div className={`avatar ${index % 3 === 1 ? 'alt' : index % 3 === 2 ? 'light' : ''}`}>
                    {initials(client.nom)}
                  </div>
                  <div>
                    <h2 className="client-name">{client.nom}</h2>
                    <p className="client-phone">
                      {client.telephone || 'Téléphone non renseigné'}
                    </p>
                  </div>
                </div>
                <span className="pill">{client.genre === 'HOMME' ? 'Homme' : 'Femme'}</span>
              </Link>
            ))}
          </section>
        )}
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
