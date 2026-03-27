import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { connectXOWallet, shortAddress } from '../lib/xo-connect.js'
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '../lib/contractABI.js'
import { getOrCreateUser } from '../lib/supabase.js'

const WalletContext = createContext(null)

const STORAGE_KEY = 'lc_wallet_address'

export function WalletProvider({ children }) {
  const [address,      setAddress]      = useState(null)
  const [signer,       setSigner]       = useState(null)
  const [provider,     setProvider]     = useState(null)
  const [isConnected,  setIsConnected]  = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error,        setError]        = useState(null)

  // ── Connect ──────────────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    setIsConnecting(true)
    setError(null)
    try {
      const { provider: p, signer: s, address: addr } = await connectXOWallet()
      setProvider(p)
      setSigner(s)
      setAddress(addr)
      setIsConnected(true)
      localStorage.setItem(STORAGE_KEY, addr)
      try { await getOrCreateUser(addr) } catch (e) { console.warn('user register:', e.message) }
    } catch (err) {
      console.error('[WalletContext] connect error:', err)
      setError(err.message || 'Error al conectar la wallet')
    } finally {
      setIsConnecting(false)
    }
  }, [])

  // ── Disconnect ───────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    setAddress(null)
    setSigner(null)
    setProvider(null)
    setIsConnected(false)
    setError(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  // ── Auto-reconnect on mount ───────────────────────────────────────────────
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && window.ethereum) {
      // Try silent reconnect (no popup)
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then(async (accounts) => {
          if (accounts && accounts[0]) {
            const p = new ethers.providers.Web3Provider(window.ethereum)
            const s = p.getSigner()
            const addr = await s.getAddress()
            setProvider(p)
            setSigner(s)
            setAddress(addr)
            setIsConnected(true)
            localStorage.setItem(STORAGE_KEY, addr)
          } else {
            localStorage.removeItem(STORAGE_KEY)
          }
        })
        .catch(() => localStorage.removeItem(STORAGE_KEY))
    }
  }, [])

  // ── Listen for account/chain changes ────────────────────────────────────
  useEffect(() => {
    if (!window.ethereum) return

    const handleAccountsChanged = (accounts) => {
      if (!accounts.length) {
        disconnect()
      } else if (accounts[0] !== address) {
        connect()
      }
    }

    const handleChainChanged = () => {
      window.location.reload()
    }

    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }, [address, connect, disconnect])

  // ── Contract helper ──────────────────────────────────────────────────────
  const getContract = useCallback(
    (signerOrProvider) => {
      const s = signerOrProvider || signer || provider
      if (!s) throw new Error('No signer or provider available')
      return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, s)
    },
    [signer, provider]
  )

  const displayAddress = address ? shortAddress(address) : null

  return (
    <WalletContext.Provider
      value={{
        address,
        displayAddress,
        signer,
        provider,
        isConnected,
        isConnecting,
        error,
        connect,
        disconnect,
        getContract,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider')
  return ctx
}
