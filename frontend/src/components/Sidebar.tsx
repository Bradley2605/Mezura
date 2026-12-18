import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { navItems } from './navItems'

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/connexion', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark sm">
          <span className="material-symbols-outlined" aria-hidden="true">
            straighten
          </span>
        </div>
        <div>
          <span className="sidebar-title">Mezura</span>
          <span className="sidebar-subtitle">Carnet de couture</span>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Navigation principale">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="sidebar-user">
          <span className="material-symbols-outlined" aria-hidden="true">
            person
          </span>
          <div>
            <span className="sidebar-user-label">Connecté</span>
            <span className="sidebar-email">{user?.email}</span>
          </div>
        </div>
        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <span className="material-symbols-outlined" aria-hidden="true">
            logout
          </span>
          Se déconnecter
        </button>
      </div>
    </aside>
  )
}
