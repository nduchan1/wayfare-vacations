import { Navigate, Outlet } from 'react-router'
import type { Role } from '../types'
import { homePath, useAuth } from './context'

/** Sends visitors to the login page, and users without the right role to their own home page. */
export function RequireAuth({ role }: { role?: Role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={homePath(user)} replace />
  return <Outlet />
}

/** Login and registration are only for people who are not logged in. */
export function GuestOnly() {
  const { user } = useAuth()
  return user ? <Navigate to={homePath(user)} replace /> : <Outlet />
}
