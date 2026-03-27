import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWallet } from '../../context/WalletContext.jsx'
import Card from '../../components/ui/Card.jsx'
import Badge from '../../components/ui/Badge.jsx'
import TokenAmount from '../../components/ui/TokenAmount.jsx'

// Mock data
const MOCK_STATS = {
  totalClients:  42,
  totalMinted:   3850,
  totalRedeemed: 1200,
  engagement:    68,
}

const MOCK_ACTIVITY = [
  { id: '1', wallet: '0xAbCd…1234', action: 'Tokens emitidos', amount: 50,  time: '10 min' },
  { id: '2', wallet: '0xEfGh…5678', action: 'Premio canjeado', amount: 100, time: '1 hora' },
  { id: '3', wallet: '0xIjKl…9012', action: 'Tokens emitidos', amount: 30,  time: '2 horas' },
  { id: '4', wallet: '0xMnOp…3456', action: 'Tokens emitidos', amount: 50,  time: '5 horas' },
  { id: '5', wallet: '0xQrSt…7890', action: 'Premio canjeado', amount: 200, time: '1 día' },
]

// Simple bar chart with CSS
function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.value))
  return (
    <div className="flex items-end gap-2 h-24">
      {data.map((d) => (
        <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-md bg-primary/70 hover:bg-primary transition-all"
            style={{ height: `${(d.value / max) * 80}px` }}
          />
          <span className="text-xs text-gray-500">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

const chartData = [
  { label: 'L',  value: 120 },
  { label: 'M',  value: 200 },
  { label: 'X',  value: 150 },
  { label: 'J',  value: 310 },
  { label: 'V',  value: 450 },
  { label: 'S',  value: 380 },
  { label: 'D',  value: 90  },
]

export default function BusinessDashboard() {
  const { displayAddress } = useWallet()
  const [copied, setCopied] = useState(false)

  const mockApiKey = 'lc_sk_rsk_' + (displayAddress || 'xxxxxxxx').replace(/\W/g, '').slice(0, 16)

  function copyApiKey() {
    navigator.clipboard.writeText(mockApiKey).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Panel del Negocio</h1>
          <p className="text-gray-400 text-sm mt-1 font-mono">{displayAddress}</p>
        </div>
        <Badge variant="active" dot className="text-sm px-3 py-1.5">
          Programa Activo
        </Badge>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Clientes',   value: MOCK_STATS.totalClients,  icon: '👥', color: 'text-accent' },
          { label: 'Tokens Emitidos',  value: MOCK_STATS.totalMinted,   icon: '🪙', color: 'text-primary' },
          { label: 'Tokens Canjeados', value: MOCK_STATS.totalRedeemed, icon: '🎁', color: 'text-yellow-400' },
          { label: 'Engagement %',     value: `${MOCK_STATS.engagement}%`, icon: '📈', color: 'text-pink-400' },
        ].map((s) => (
          <Card key={s.label} className="text-center py-5">
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
            <div className="text-gray-400 text-xs mt-1">{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-4">
        <Link
          to="/business/rules"
          className="glass rounded-2xl p-5 text-center card-hover border border-white/5 hover:border-primary/30 transition-all"
        >
          <span className="text-3xl block mb-2">⚙️</span>
          <p className="text-white text-sm font-medium">Reglas</p>
        </Link>
        <Link
          to="/business/prizes"
          className="glass rounded-2xl p-5 text-center card-hover border border-white/5 hover:border-accent/30 transition-all"
        >
          <span className="text-3xl block mb-2">🎁</span>
          <p className="text-white text-sm font-medium">Premios</p>
        </Link>
        <div className="glass rounded-2xl p-5 text-center border border-white/5 opacity-60 cursor-not-allowed">
          <span className="text-3xl block mb-2">📊</span>
          <p className="text-gray-400 text-sm font-medium">Analíticas</p>
          <p className="text-xs text-gray-600 mt-1">Próximamente</p>
        </div>
      </div>

      {/* Chart + Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Weekly chart */}
        <Card>
          <Card.Header>
            <Card.Title>Tokens emitidos esta semana</Card.Title>
          </Card.Header>
          <Card.Body>
            <BarChart data={chartData} />
            <p className="text-xs text-gray-500 mt-3 text-center">
              Total: {chartData.reduce((a, d) => a + d.value, 0)} tokens
            </p>
          </Card.Body>
        </Card>

        {/* Recent activity */}
        <Card>
          <Card.Header>
            <Card.Title>Actividad reciente</Card.Title>
          </Card.Header>
          <Card.Body className="space-y-2">
            {MOCK_ACTIVITY.map((tx) => (
              <div key={tx.id} className="flex items-center gap-3 py-1.5 border-b border-white/5 last:border-0">
                <span className="text-sm">
                  {tx.action.includes('emitid') ? '➕' : '🎁'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-mono truncate">{tx.wallet}</p>
                  <p className="text-gray-500 text-xs">{tx.action} · {tx.time}</p>
                </div>
                <span className="text-sm font-bold text-primary shrink-0">
                  {tx.amount} 🪙
                </span>
              </div>
            ))}
          </Card.Body>
        </Card>
      </div>

      {/* QR Code display */}
      <Card className="flex flex-col sm:flex-row gap-6 items-center">
        {/* Static QR placeholder */}
        <div className="shrink-0 w-36 h-36 bg-white rounded-xl p-2 flex items-center justify-center">
          <div className="w-full h-full grid grid-cols-5 gap-0.5">
            {Array.from({ length: 25 }).map((_, i) => (
              <div
                key={i}
                className={`rounded-sm ${
                  [0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24,7,12,17].includes(i)
                    ? 'bg-black'
                    : 'bg-white'
                }`}
              />
            ))}
          </div>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h3 className="text-white font-bold text-lg mb-2">
            Código QR de tu programa
          </h3>
          <p className="text-gray-400 text-sm mb-4">
            Mostrá este QR en tu negocio para que los clientes escaneen y ganen tokens después de cada compra.
          </p>
          <button className="text-primary text-sm border border-primary/30 px-4 py-2 rounded-xl hover:bg-primary/10 transition-colors">
            📥 Descargar QR
          </button>
        </div>
      </Card>

      {/* API Key */}
      <Card>
        <Card.Header className="flex items-center justify-between">
          <Card.Title>🔑 API Key del negocio</Card.Title>
          <Badge variant="info">Mock</Badge>
        </Card.Header>
        <Card.Body>
          <p className="text-gray-400 text-sm mb-3">
            Usá esta clave para integrar LoyalChain con tu sistema de punto de venta.
          </p>
          <div className="flex gap-2">
            <div className="flex-1 glass rounded-xl px-4 py-3 font-mono text-sm text-gray-300 border border-white/10 overflow-hidden">
              <span className="truncate block">{mockApiKey}</span>
            </div>
            <button
              onClick={copyApiKey}
              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all shrink-0 ${
                copied
                  ? 'bg-accent/20 text-accent border border-accent/30'
                  : 'bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30'
              }`}
            >
              {copied ? '✓ Copiado' : '📋 Copiar'}
            </button>
          </div>
        </Card.Body>
      </Card>
    </div>
  )
}
