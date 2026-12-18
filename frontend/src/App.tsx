import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Accueil from './pages/Accueil'
import Clients from './pages/Clients'
import Commandes from './pages/Commandes'
import Connexion from './pages/Connexion'
import FicheClient from './pages/FicheClient'
import Inscription from './pages/Inscription'
import NouveauClient from './pages/NouveauClient'
import Profil from './pages/Profil'

function App() {
  return (
    <Routes>
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Accueil />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/nouveau" element={<NouveauClient />} />
          <Route path="/clients/:id" element={<FicheClient />} />
          <Route path="/commandes" element={<Commandes />} />
          <Route path="/profil" element={<Profil />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
