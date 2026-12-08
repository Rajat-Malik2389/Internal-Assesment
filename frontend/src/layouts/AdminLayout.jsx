
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminLayout() {
  const { logout } = useAuth()

  const navItems = [
    { label: 'Dashboard', path: '/admin' },
    { label: 'Awards', path: '/admin/awards' },
    { label: 'Nominations', path: '/admin/nominations' },
    { label: 'Users', path: '/admin/users' },
  ]

  return (
    <div className="flex min-h-screen bg-slate-100">

      <aside className="w-64 shrink-0 bg-slate-950 p-6 text-white">
        <h1 className="mb-10 text-xl font-bold">
          OCAI Admin
        </h1>

        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === basePath}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-emerald-500 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={logout}
          className="mt-10 rounded-lg px-4 py-2 text-sm text-red-300 transition hover:bg-slate-800"
        >
          Logout
        </button>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <Outlet />
      </main>

    </div>
  )
}
