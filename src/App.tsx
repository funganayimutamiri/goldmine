import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { ToastContainer } from './components/ui/ToastContainer'
import { MainLayout } from './components/layout/MainLayout'
import { CostDashboard } from './pages/CostDashboard'
import { JourneyPage } from './pages/JourneyPage'
import { StagePage } from './pages/StagePage'
import { LoginPage } from './pages/LoginPage'
import { AuthCallback } from './pages/AuthCallback'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { useAuthStore } from './stores/authStore'

function App() {
  const initialize = useAuthStore((s) => s.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="min-h-screen">
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* Protected: everything else uses the sidebar layout */}
            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<JourneyPage />} />
              <Route path="/stages/:slug" element={<StagePage />} />
              <Route path="/costs" element={<CostDashboard />} />
            </Route>
          </Routes>
          <ToastContainer />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
