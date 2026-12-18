import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'

export default function Inscription() {
  const { user, register } = useAuth()
  const navigate = useNavigate()

  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }

    setSubmitting(true)
    try {
      await register(nom.trim(), email.trim(), password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Inscription impossible')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-screen">
      <main className="stack-lg">
        <header className="auth-brand">
          <div className="brand-mark">
            <span className="material-symbols-outlined" aria-hidden="true">
              straighten
            </span>
          </div>
          <div>
            <h1 className="auth-title">Créer un compte</h1>
            <p className="auth-subtitle">Quelques secondes pour ouvrir votre atelier</p>
          </div>
        </header>

        <section className="auth-card">
          <form className="form" onSubmit={handleSubmit}>
            {error && <p className="error-banner">{error}</p>}

            <div className="field">
              <label htmlFor="register-nom">Nom</label>
              <input
                id="register-nom"
                className="input"
                type="text"
                autoComplete="name"
                placeholder="Ex. Maman Kossi"
                value={nom}
                onChange={(event) => setNom(event.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                className="input"
                type="email"
                autoComplete="email"
                placeholder="atelier@mezura.bj"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="register-password">Mot de passe</label>
              <input
                id="register-password"
                className="input"
                type="password"
                autoComplete="new-password"
                placeholder="6 caractères minimum"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? 'Création…' : 'Créer mon compte'}
            </button>
          </form>
        </section>

        <footer className="auth-footer">
          <Link className="auth-link" to="/connexion">
            J’ai déjà un compte
          </Link>
        </footer>
      </main>
    </div>
  )
}
