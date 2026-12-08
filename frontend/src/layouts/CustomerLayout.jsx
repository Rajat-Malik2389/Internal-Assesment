
import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function CustomerLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-2xl font-bold text-slate-900">
            OCAI Awards
          </Link>

          <div className="flex items-center gap-6 text-sm font-medium">
            <Link to="/awards">Awards</Link>

            {user ? (
              <>
                <Link to="/my-nominations">My Nominations</Link>
                <button onClick={logout}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  )
}
