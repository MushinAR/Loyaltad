import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { ethers } from 'ethers'
import { useWallet } from './WalletContext.jsx'
import { fetchTransactions } from '../lib/supabase.js'
import { getRSKReadProvider } from '../lib/xo-connect.js'

const LoyaltyContext = createContext(null)

// Mock business programs — replace with real on-chain / Supabase queries
const MOCK_PROGRAMS = [
  {
    address: '0xAaaa000000000000000000000000000000000001',
    name: 'Café del Centro',
    emoji: '☕',
    tokensEarned: 150,
  },
  {
    address: '0xBbbb000000000000000000000000000000000002',
    name: 'Gym ProFit',
    emoji: '💪',
    tokensEarned: 80,
  },
  {
    address: '0xCccc000000000000000000000000000000000003',
    name: 'Restaurante La Plaza',
    emoji: '🍽️',
    tokensEarned: 220,
  },
]

export function LoyaltyProvider({ children }) {
  const { address, getContract, isConnected, provider } = useWallet()

  const [userTokenBalance, setUserTokenBalance] = useState('0')
  const [userPrograms,     setUserPrograms]     = useState([])
  const [recentActivity,   setRecentActivity]   = useState([])
  const [isLoading,        setIsLoading]        = useState(false)
  const [error,            setError]            = useState(null)

  // ── fetchBalance ────────────────────────────────────────────────────────
  const fetchBalance = useCallback(async () => {
    if (!address) return
    try {
      const contract = getContract(provider || getRSKReadProvider())
      const raw = await contract.balanceOf(address)
      const formatted = ethers.utils.formatUnits(raw, 18)
      // Show up to 2 decimals, remove trailing zeros
      const display = parseFloat(formatted).toLocaleString('es-AR', {
        maximumFractionDigits: 2,
      })
      setUserTokenBalance(display)
    } catch (err) {
      console.warn('[LoyaltyContext] fetchBalance error:', err.message)
      // Use mock value for demo if contract not deployed
      setUserTokenBalance('450')
    }
  }, [address, getContract, provider])

  // ── fetchActivity ───────────────────────────────────────────────────────
  const fetchActivity = useCallback(async () => {
    if (!address) return
    try {
      const txs = await fetchTransactions(address)
      setRecentActivity(txs)
    } catch (err) {
      console.warn('[LoyaltyContext] fetchActivity error:', err.message)
      // Mock activity for demo
      setRecentActivity([
        {
          id: '1',
          type: 'mint',
          business_name: 'Café del Centro',
          amount: 50,
          created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        },
        {
          id: '2',
          type: 'mint',
          business_name: 'Gym ProFit',
          amount: 80,
          created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        },
        {
          id: '3',
          type: 'redeem',
          business_name: 'Café del Centro',
          amount: -100,
          reward_id: 'cafe-gratis',
          created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        },
        {
          id: '4',
          type: 'mint',
          business_name: 'Restaurante La Plaza',
          amount: 220,
          created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        },
        {
          id: '5',
          type: 'mint',
          business_name: 'Gym ProFit',
          amount: 10,
          created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
        },
      ])
    }
  }, [address])

  // ── fetchPrograms ───────────────────────────────────────────────────────
  const fetchPrograms = useCallback(async () => {
    // In production: query the contract for businesses, then filter by user events
    // For demo, use mock data
    setUserPrograms(MOCK_PROGRAMS)
  }, [])

  // ── refreshAll ──────────────────────────────────────────────────────────
  const refreshAll = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      await Promise.all([fetchBalance(), fetchActivity(), fetchPrograms()])
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [fetchBalance, fetchActivity, fetchPrograms])

  // Auto-fetch when wallet connects
  useEffect(() => {
    if (isConnected && address) {
      refreshAll()
    } else {
      setUserTokenBalance('0')
      setRecentActivity([])
      setUserPrograms([])
    }
  }, [isConnected, address, refreshAll])

  return (
    <LoyaltyContext.Provider
      value={{
        userTokenBalance,
        userPrograms,
        recentActivity,
        isLoading,
        error,
        fetchBalance,
        fetchActivity,
        refreshAll,
      }}
    >
      {children}
    </LoyaltyContext.Provider>
  )
}

export function useLoyalty() {
  const ctx = useContext(LoyaltyContext)
  if (!ctx) throw new Error('useLoyalty must be used inside LoyaltyProvider')
  return ctx
}
