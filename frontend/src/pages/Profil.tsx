import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'

function initials(nom: string) {
  return nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export default function Profil() {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()

  const [nom, setNom] = useState(user?.nom ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [infoSaving, setInfoSaving] = useState(false)
  const [infoError, setInfoError] = useState('')
  const [infoSuccess, setInfoSuccess] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  async function saveInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setInfoError('')
    setInfoSuccess(false)
    setInfoSaving(true)
    try {
      await updateProfile(nom.trim(), email.trim())
      setInfoSuccess(true)
    } catch (err) {
      setInfoError(err instanceof ApiError ? err.message : 'Enregistrement impossible')
    } finally {
      setInfoSaving(false)
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess(false)

    if (newPassword.length < 6) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 6 caractères.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Les deux nouveaux mots de passe ne correspondent pas.')
      return
    }

    setPasswordSaving(true)
    try {
      await api('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSuccess(true)
    } catch (err) {
      setPasswordError(
        err instanceof ApiError ? err.message : 'Changement de mot de passe impossible',
      )
    } finally {
      setPasswordSaving(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/connexion', { replace: true })
  }

  return (
    <>
      <header className="page-header">
        <div>
          <span className="eyebrow">Mon compte</span>
          <h1 className="page-title">Profil</h1>
        </div>
      </header>

      <main className="page-body">
        <div className="stack-lg">
          <section className="card profile-card">
            <div className="avatar-lg">{initials(nom)}</div>
            <div>
              <p className="identity-name">{nom || 'Mon compte'}</p>
              <p className="profile-email">{email}</p>
            </div>
          </section>

          <section className="card stack">
            <div>
              <h2 className="section-title">Informations du compte</h2>
              <p className="muted small">Le nom apparaît dans la salutation de l’accueil.</p>
            </div>
            <form className="form" onSubmit={saveInfo}>
              {infoError && <p className="error-banner">{infoError}</p>}
              {infoSuccess && <p className="success-banner">Informations mises à jour.</p>}

              <div className="field">
                <label htmlFor="profile-nom">Nom complet</label>
                <input
                  id="profile-nom"
                  className="input"
                  type="text"
                  autoComplete="name"
                  value={nom}
                  onChange={(event) => {
                    setNom(event.target.value)
                    setInfoSuccess(false)
                  }}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="profile-email">Email</label>
                <input
                  id="profile-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setInfoSuccess(false)
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={infoSaving}
              >
                {infoSaving ? 'Enregistrement…' : 'Enregistrer les modifications'}
              </button>
            </form>
          </section>

          <section className="card stack">
            <div>
              <h2 className="section-title">Changer le mot de passe</h2>
              <p className="muted small">6 caractères minimum.</p>
            </div>
            <form className="form" onSubmit={savePassword}>
              {passwordError && <p className="error-banner">{passwordError}</p>}
              {passwordSuccess && <p className="success-banner">Mot de passe modifié.</p>}

              <div className="field">
                <label htmlFor="profile-current-password">Mot de passe actuel</label>
                <input
                  id="profile-current-password"
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => {
                    setCurrentPassword(event.target.value)
                    setPasswordSuccess(false)
                  }}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="profile-new-password">Nouveau mot de passe</label>
                <input
                  id="profile-new-password"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value)
                    setPasswordSuccess(false)
                  }}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="profile-confirm-password">Confirmer le nouveau mot de passe</label>
                <input
                  id="profile-confirm-password"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    setPasswordSuccess(false)
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-secondary btn-block"
                disabled={passwordSaving}
              >
                {passwordSaving ? 'Modification…' : 'Changer le mot de passe'}
              </button>
            </form>
          </section>

          <section className="card stack">
            <h2 className="section-title">À propos</h2>
            <p className="small">
              <span className="muted">Application : </span>
              Mezura
            </p>
            <p className="small">
              <span className="muted">Version : </span>
              1.0
            </p>
            <p className="muted small">
              Carnet de mesures et de commandes pour couturières.
            </p>
          </section>

          <button type="button" className="btn btn-secondary btn-block" onClick={handleLogout}>
            <span className="material-symbols-outlined" aria-hidden="true">
              logout
            </span>
            Se déconnecter
          </button>
        </div>
      </main>
    </>
  )
}
