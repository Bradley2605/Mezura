import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from './BottomNav'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const { pathname } = useLocation()
  const hideBottomNav = pathname === '/clients/nouveau'

  return (
    <div className={`app-shell${hideBottomNav ? ' no-nav' : ''}`}>
      <Sidebar />
      <div className="app-main">
        <Outlet />
      </div>
      {!hideBottomNav && <BottomNav />}
    </div>
  )
}
