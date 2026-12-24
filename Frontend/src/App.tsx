import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import { homePath, useAuth } from './auth/context'
import { GuestOnly, RequireAuth } from './auth/guards'
import { EmptyState } from './components/Feedback'
import { Layout } from './components/Layout'
import { AboutPage } from './pages/AboutPage'
import { AdminPage } from './pages/AdminPage'
import { AskPage, RecommendationPage } from './pages/AiPages'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import { ReportPage } from './pages/ReportPage'
import { AddVacationPage, EditVacationPage } from './pages/VacationFormPages'
import { VacationsPage } from './pages/VacationsPage'

function Home() {
  return <Navigate to={homePath(useAuth().user)} replace />
}

function NotFound() {
  return (
    <EmptyState title="This page is off the map">
      <Link to="/" className="button">
        Back to Wayfare
      </Link>
    </EmptyState>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<AboutPage />} />
            <Route element={<GuestOnly />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route path="recommendation" element={<RecommendationPage />} />
              <Route path="ask" element={<AskPage />} />
            </Route>
            <Route element={<RequireAuth role="user" />}>
              <Route path="vacations" element={<VacationsPage />} />
            </Route>
            <Route path="admin" element={<RequireAuth role="admin" />}>
              <Route index element={<AdminPage />} />
              <Route path="vacations/new" element={<AddVacationPage />} />
              <Route path="vacations/:id/edit" element={<EditVacationPage />} />
              <Route path="report" element={<ReportPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
