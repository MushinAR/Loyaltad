import { Routes, Route, Navigate } from 'react-router-dom'
import { WalletProvider } from './context/WalletContext.jsx'
import { LoyaltyProvider } from './context/LoyaltyContext.jsx'
import Layout from './components/layout/Layout.jsx'

// Pages
import Landing          from './pages/Landing.jsx'
import ConnectWallet    from './pages/onboarding/ConnectWallet.jsx'
import ClientHome       from './pages/client/ClientHome.jsx'
import MyRewards        from './pages/client/MyRewards.jsx'
import Redeem           from './pages/client/Redeem.jsx'
import Missions         from './pages/client/Missions.jsx'
import BusinessDashboard from './pages/business/BusinessDashboard.jsx'
import ManageRules      from './pages/business/ManageRules.jsx'
import ManagePrizes     from './pages/business/ManagePrizes.jsx'
import AdminLogin       from './pages/admin/AdminLogin.jsx'
import AdminPanel       from './pages/admin/AdminPanel.jsx'

// Simple guard — redirects to /connect if wallet not connected
function RequireWallet({ children }) {
  const walletConnected =
    typeof window !== 'undefined' && !!localStorage.getItem('lc_wallet_address')
  if (!walletConnected) return <Navigate to="/connect" replace />
  return children
}

export default function App() {
  return (
    <WalletProvider>
      <LoyaltyProvider>
        <Layout>
          <Routes>
            {/* Public */}
            <Route path="/"        element={<Landing />} />
            <Route path="/connect" element={<ConnectWallet />} />

            {/* Client */}
            <Route
              path="/client"
              element={
                <RequireWallet>
                  <ClientHome />
                </RequireWallet>
              }
            />
            <Route
              path="/client/rewards"
              element={
                <RequireWallet>
                  <MyRewards />
                </RequireWallet>
              }
            />
            <Route
              path="/client/redeem"
              element={
                <RequireWallet>
                  <Redeem />
                </RequireWallet>
              }
            />
            <Route
              path="/client/missions"
              element={
                <RequireWallet>
                  <Missions />
                </RequireWallet>
              }
            />

            {/* Business */}
            <Route
              path="/business"
              element={
                <RequireWallet>
                  <BusinessDashboard />
                </RequireWallet>
              }
            />
            <Route
              path="/business/rules"
              element={
                <RequireWallet>
                  <ManageRules />
                </RequireWallet>
              }
            />
            <Route
              path="/business/prizes"
              element={
                <RequireWallet>
                  <ManagePrizes />
                </RequireWallet>
              }
            />

            {/* Admin — no wallet required, uses Supabase Auth */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin"       element={<AdminPanel />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </LoyaltyProvider>
    </WalletProvider>
  )
}
