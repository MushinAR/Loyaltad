import { useState, useEffect } from 'react'
import { useWallet } from '../../context/WalletContext.jsx'
import { useLoyalty } from '../../context/LoyaltyContext.jsx'
import { fetchMissions, fetchUserMissions, completeMission } from '../../lib/supabase.js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const INTERNAL_SECRET = import.meta.env.VITE_INTERNAL_SECRET ?? 'loyaltad-internal-secret'

const MOCK_MISSIONS = [
  { id: '1', title: 'Primera conexión', description: 'Conectá tu wallet por primera vez', emoji: '🔐', tokens_reward: 50, mission_type: 'one_time' },
  { id: '2', title: 'Visita diaria', description: 'Ingresá a la app hoy', emoji: '📅', tokens_reward: 10, mission_type: 'daily' },
  { id: '3', title: 'Primer canje', description: 'Canjeá tu primer premio', emoji: '🎁', tokens_reward: 100, mission_type: 'one_time' },
  { id: '4', title: 'Explorador', description: 'Visitá 3 negocios distintos', emoji: '🗺️', tokens_reward: 200, mission_type: 'one_time' },
  { id: '5', title: 'Racha semanal', description: 'Completá misiones 7 días seguidos', emoji: '🔥', tokens_reward: 500, mission_type: 'weekly' },
]

const MOCK_COMPLETED = new Set(['1', '2'])

const TYPE_BADGES = {
  daily:    { label: 'Diaria',    classes: 'bg-yellow-500/20 text-yellow-400' },
  weekly:   { label: 'Semanal',   classes: 'bg-purple-500/20 text-purple-400' },
  one_time: { label: 'Única vez', classes: 'bg-blue-500/20 text-blue-400'    },
}

export default function Missions() {
  const { address } = useWallet()
  const { refreshAll } = useLoyalty()

  const [missions,        setMissions]        = useState([])
  const [completedIds,    setCompletedIds]    = useState(new Set())
  const [isLoading,       setIsLoading]       = useState(true)
  const [completing,      setCompleting]      = useState(null)  // missionId being completed
  const [toast,           setToast]           = useState(null)   // { text, reward }

  // ── Load data ─────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      setIsLoading(true)
      try {
        const [allMissions, userMissions] = await Promise.all([
          fetchMissions(),
          address ? fetchUserMissions(address) : Promise.resolve([]),
        ])
        setMissions(allMissions.length ? allMissions : MOCK_MISSIONS)
        const ids = new Set(userMissions.map((m) => m.mission_id))
        setCompletedIds(ids.size ? ids : MOCK_COMPLETED)
      } catch {
        // Supabase not configured — use mock data
        setMissions(MOCK_MISSIONS)
        setCompletedIds(MOCK_COMPLETED)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [address])

  // ── Complete mission ───────────────────────────────────────────────────────
  async function handleComplete(mission) {
    if (!address || completing) return
    setCompleting(mission.id)

    try {
      // 1. Record completion in Supabase
      try {
        await completeMission(address, mission.id, null)
      } catch (dbErr) {
        console.warn('[Missions] completeMission DB error:', dbErr.message)
        // Continue anyway — mission may already exist or table missing
      }

      // 2. Update local state immediately
      setCompletedIds((prev) => new Set([...prev, mission.id]))

      // 3. Call Edge Function to mint tokens on-chain
      let blockchainOk = false
      try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/mint-tokens`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-secret': INTERNAL_SECRET,
          },
          body: JSON.stringify({
            walletAddress: address,
            amount: mission.tokens_reward,
            missionId: mission.id,
            missionTitle: mission.title,
          }),
        })
        blockchainOk = res.ok
      } catch (fetchErr) {
        console.warn('[Missions] mint-tokens fetch error:', fetchErr.message)
      }

      // 4. Show toast
      if (blockchainOk) {
        setToast({
          text: `¡Misión completada! +${mission.tokens_reward} 🪙 minteados a tu wallet`,
          reward: mission.tokens_reward,
        })
      } else {
        setToast({
          text: `¡Misión completada!`,
          reward: mission.tokens_reward,
        })
      }

      setTimeout(() => setToast(null), 3500)

      // 5. Refresh balances
      refreshAll()
    } finally {
      setCompleting(null)
    }
  }

  // ── Derived stats ─────────────────────────────────────────────────────────
  const completedMissions = missions.filter((m) => completedIds.has(m.id))
  const tokensFromMissions = completedMissions.reduce((sum, m) => sum + m.tokens_reward, 0)

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-28 space-y-6">

      {/* ── Toast notification ──────────────────────────────────────────────── */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 glass-strong border border-accent/40 rounded-2xl px-5 py-3 flex items-center gap-3 shadow-lg animate-slide-up">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="text-white font-semibold text-sm">{toast.text}</p>
            <p className="text-accent text-xs font-bold">+{toast.reward} 🪙</p>
          </div>
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-white text-2xl font-black mb-1">Misiones</h1>
        <p className="text-gray-400 text-sm">Completá misiones y ganá tokens LOYAL</p>
      </div>

      {/* ── Stats summary ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-2xl p-4 border border-white/10 text-center">
          <p className="text-3xl font-black text-gradient-orange">
            {completedMissions.length}
          </p>
          <p className="text-gray-400 text-xs mt-1">Misiones completadas</p>
        </div>
        <div className="glass rounded-2xl p-4 border border-white/10 text-center">
          <p className="text-3xl font-black text-accent">
            +{tokensFromMissions}
          </p>
          <p className="text-gray-400 text-xs mt-1">Tokens ganados 🪙</p>
        </div>
      </div>

      {/* ── Missions list ───────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-2xl p-4 border border-white/10 animate-pulse h-24" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {missions.map((mission) => {
            const done = completedIds.has(mission.id)
            const badge = TYPE_BADGES[mission.mission_type] || TYPE_BADGES.one_time

            return (
              <div
                key={mission.id}
                className={[
                  'glass rounded-2xl p-4 border border-white/10 card-hover transition-all',
                  done ? 'opacity-60' : '',
                ].join(' ')}
              >
                <div className="flex items-start gap-4">
                  {/* Emoji */}
                  <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-3xl shrink-0">
                    {mission.emoji}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="text-white font-bold text-sm">{mission.title}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.classes}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed mb-3">
                      {mission.description}
                    </p>

                    {/* Bottom row: reward + action */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-primary font-black text-sm">
                        +{mission.tokens_reward} 🪙
                      </span>

                      {done ? (
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-green-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          Completada
                        </div>
                      ) : (
                        <button
                          onClick={() => handleComplete(mission)}
                          disabled={completing === mission.id}
                          className="bg-primary hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold px-4 py-1.5 rounded-xl btn-glow transition-all active:scale-95 flex items-center gap-1.5"
                        >
                          {completing === mission.id ? (
                            <>
                              <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                              </svg>
                              Procesando...
                            </>
                          ) : (
                            'Completar'
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Empty state ─────────────────────────────────────────────────────── */}
      {!isLoading && missions.length === 0 && (
        <div className="glass rounded-2xl p-10 text-center border border-white/10">
          <p className="text-4xl mb-3">🎯</p>
          <p className="text-gray-400">No hay misiones disponibles por ahora.</p>
        </div>
      )}
    </div>
  )
}
