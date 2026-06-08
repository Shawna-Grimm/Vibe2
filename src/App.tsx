import { Routes, Route, Navigate, useLocation } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Navbar } from "@/components/Navbar"

// Pages
import LandingPage from "@/pages/LandingPage"
import LoginPage from "@/pages/LoginPage"
import SignupPage from "@/pages/SignupPage"
import OnboardingPage from "@/pages/OnboardingPage"
import DiscoverPage from "@/pages/DiscoverPage"
import MatchesPage from "@/pages/MatchesPage"
import ChatPage from "@/pages/ChatPage"
import ProfilePage from "@/pages/ProfilePage"
import ClassifiedsPage from "@/pages/ClassifiedsPage"

// Simple protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, currentUser } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-white/50">Loading your vibe...</div>
  }

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { currentUser, isProfileComplete } = useAuth()

  if (currentUser && !isProfileComplete(currentUser)) {
    return <Navigate to="/onboarding" replace />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Onboarding (protected but special gate) */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* Main app (protected + profile must be complete) */}
        <Route
          path="/discover"
          element={
            <ProtectedRoute>
              <OnboardingGate>
                <DiscoverPage />
              </OnboardingGate>
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches"
          element={
            <ProtectedRoute>
              <OnboardingGate>
                <MatchesPage />
              </OnboardingGate>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <OnboardingGate>
                <ChatPage />
              </OnboardingGate>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:matchId"
          element={
            <ProtectedRoute>
              <OnboardingGate>
                <ChatPage />
              </OnboardingGate>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Classifieds - protected community board */}
        <Route
          path="/classifieds"
          element={
            <ProtectedRoute>
              <OnboardingGate>
                <ClassifiedsPage />
              </OnboardingGate>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
