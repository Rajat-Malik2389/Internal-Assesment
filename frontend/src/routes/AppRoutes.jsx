

import { Routes, Route } from 'react-router-dom'

import CustomerLayout from '../layouts/CustomerLayout'
import AdminLayout from '../layouts/AdminLayout'
import ProtectedRoute from '../components/protected/ProtectedRoute'
import Home from '../features/home/pages/Home'

// Customer pages
import Awards from '../features/awards/pages/Awards'
import Login from '../features/auth/pages/Login'
import Register from '../features/auth/pages/Register'
import MyNominations from '../features/nominations/pages/MyNominations'
import NominationForm from '../features/nominations/pages/NominationForm'

// Admin pages
import AdminDashboard from '../features/admin/pages/Dashboard'
import ManageAwards from '../features/admin/pages/ManageAwards'
import ManageNominations from '../features/admin/pages/ManageNominations'
import ManageUsers from '../features/admin/pages/ManageUsers'




function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="mt-3 text-slate-500">Page not found</p>
    </div>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer application */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/awards" element={<Awards />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
{/* Customer protected routes */}
        <Route element={<ProtectedRoute role="user" />}>
          <Route
            path="/my-nominations"
            element={<MyNominations />}
          />
          <Route
            path="/nominate"
            element={<NominationForm />}
          />
        </Route>
      </Route>

      {/* Admin application */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="awards" element={<ManageAwards />} />
          <Route
            path="nominations"
            element={<ManageNominations />}
          />
          <Route path="users" element={<ManageUsers />} />
        </Route>
      </Route>
<Route path="*" element={<NotFound />} />
    </Routes>
  )
}
