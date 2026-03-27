import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function shortAddr(addr = '') {
  if (addr.length < 10) return addr
  return addr.slice(0, 6) + '...' + addr.slice(-4)
}

export default function AdminPanel() {
  const navigate = useNavigate()

  const [session,      setSession]      = useState(null)
  const [authLoading,  setAuthLoading]  = useState(true)

  // Mint form
  const [wallet,       setWallet]       = useState('')
  const [amount,       setAmount]       = useState('')
  const [note,         setNote]         = useState('')
  const [minting,      setMinting]      = useState(false)
  const [mintResult,   setMintResult]   = useState(null) // { ok, message }

  // Table & stats
  const [transactions, setTransactions] = useState([])
  const [stats,        setStats]        = useState({ totalMinted: 0, totalUsers: 0 })
  const [txLoading,    setTxLoading]    = useState(false)

  // ── Auth guard ─────────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!s) {
        navigate('/admin/login', { replace: true })
      } else {
        setSession(s)
      }
      setAuthLoading(false)
    })
  }, [navigate])

  // ── Fetch transactions & stats ─────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setTxLoading(true)
    try {
      const { data: txs } = await supabase
        .from('loyalty_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      setTransactions(txs || [])

      // Stats
      const { data: allTxs } = await supabase
        .from('loyalty_transactions')
        .select('amount, wallet_address')

      if (allTxs) {
        const totalMinted = allTxs.reduce((sum, t) => sum + (t.amount || 0), 0)
        const uniqueWallets = new Set(allTxs.map((t) => t.wallet_address)).size
        setStats({ totalMinted, totalUsers: uniqueWallets })
      }
    } catch (err) {
      console.warn('fetchData error:', err.message)
    } finally {
      setTxLoading(false)
    }
  }, [])

  useEffect(() => {
    if (session) fetchData()
  }, [session, fetchData])

  // ── Logout ─────────────────────────────────────────────────────────────────
  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/admin/login', { replace: true })
  }

  // ── Mint tokens ────────────────────────────────────────────────────────────
  async function handleMint(e) {
    e.preventDefault()
    setMintResult(null)
    setMinting(true)

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/mint-tokens`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          walletAddress: wallet.trim(),
          amount: Number(amount),
          missionTitle: note || undefined,
        }),
      })

      const json = await res.json()

      if (!res.ok) throw new Error(json.error || 'Error al mintear')

      setMintResult({ ok: true, message: `Minteado exitoso. TX: ${json.txHash}` })
      setWallet('')
      setAmount('')
      setNote('')
      fetchData()
    } catch (err) {
      setMintResult({ ok: false, message: err.message })
    } finally {
      setMinting(false)
    }
  }

  // ── Loading state ──────────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!session) return null

  return (
    <div className="min-h-screen bg-dark px-4 py-8 pb-16">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* ── Header ────────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white text-2xl font-black">Panel Master</h1>
            <p className="text-gray-400 text-sm">Loyaltad — Administración</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-red-400 border border-white/10 hover:border-red-400/30 px-3 py-2 rounded-xl transition-all"
          >
            Cerrar sesión
          </button>
        </div>

        {/* ── Stats ─────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          <div className="glass rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-3xl font-black text-gradient-orange">
              {stats.totalMinted.toLocaleString('es-AR')}
            </p>
            <p className="text-gray-400 text-xs mt-1">Tokens minteados 🪙</p>
          </div>
          <div className="glass rounded-2xl p-4 border border-white/10 text-center">
            <p className="text-3xl font-black text-accent">
              {stats.totalUsers}
            </p>
            <p className="text-gray-400 text-xs mt-1">Wallets únicas</p>
          </div>
        </div>

        {/* ── Mint form ─────────────────────────────────────────────────────── */}
        <div className="glass-strong rounded-3xl p-6 border border-white/10">
          <h2 className="text-white font-bold text-base mb-4 flex items-center gap-2">
            <span className="text-xl">🪙</span> Mintear tokens
          </h2>

          <form onSubmit={handleMint} className="space-y-4">
            {/* Wallet */}
            <div>
              <label className="block text-gray-300 text-xs font-semibold mb-2 uppercase tracking-wide">
                Wallet del consumidor
              </label>
              <input
                type="text"
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                placeholder="0x..."
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm font-mono focus:outline-none focus:border-primary/60 transition-all"
              />
            </div>

            {/* Amount + Note */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 text-xs font-semibold mb-2 uppercase tracking-wide">
                  Cantidad
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="100"
                  min="1"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary/60 transition-all"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-xs font-semibold mb-2 uppercase tracking-wide">
                  Nota (opcional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Premio especial..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary/60 transition-all"
                />
              </div>
            </div>

            {/* Result */}
            {mintResult && (
              <div
                className={[
                  'rounded-xl px-4 py-3 border text-xs font-medium break-all',
                  mintResult.ok
                    ? 'bg-green-500/10 border-green-500/30 text-green-400'
                    : 'bg-red-500/10 border-red-500/30 text-red-400',
                ].join(' ')}
              >
                {mintResult.ok ? '✅ ' : '❌ '}{mintResult.message}
              </div>
            )}

            <button
              type="submit"
              disabled={minting}
              className="w-full bg-primary hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl btn-glow transition-all active:scale-95 text-sm"
            >
              {minting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Minteando...
                </span>
              ) : (
                'Mintear tokens'
              )}
            </button>
          </form>
        </div>

        {/* ── Recent transactions ───────────────────────────────────────────── */}
        <div className="glass rounded-3xl border border-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/5">
            <h2 className="text-white font-bold text-base flex items-center gap-2">
              <span className="text-xl">📋</span> Últimas transacciones
            </h2>
          </div>

          {txLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-gray-500 text-sm">No hay transacciones aún.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {transactions.map((tx) => (
                <div key={tx.id} className="px-5 py-3 flex items-center gap-3">
                  {/* Type icon */}
                  <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                    <span className="text-sm">
                      {tx.type === 'mission' ? '🎯' : tx.type === 'redeem' ? '🎁' : '🪙'}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold font-mono truncate">
                      {shortAddr(tx.wallet_address)}
                    </p>
                    <p className="text-gray-500 text-xs capitalize">
                      {tx.type} {tx.created_at && `· ${formatDate(tx.created_at)}`}
                    </p>
                  </div>

                  {/* Amount */}
                  <span className="text-accent font-black text-sm shrink-0">
                    +{tx.amount} 🪙
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
