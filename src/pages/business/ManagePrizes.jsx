import { useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card.jsx'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'
import TokenAmount from '../../components/ui/TokenAmount.jsx'

const INITIAL_PRIZES = [
  {
    id: '1',
    name: 'Café gratis',
    description: 'Un café de especialidad a elección.',
    tokenCost: 100,
    emoji: '☕',
    isActive: true,
    redemptions: 24,
  },
  {
    id: '2',
    name: '20% de descuento',
    description: 'Descuento del 20% en tu próxima compra.',
    tokenCost: 300,
    emoji: '💸',
    isActive: true,
    redemptions: 8,
  },
  {
    id: '3',
    name: 'Producto especial',
    description: 'Producto exclusivo para miembros del programa.',
    tokenCost: 500,
    emoji: '🎁',
    isActive: true,
    redemptions: 3,
  },
  {
    id: '4',
    name: 'Envío gratis',
    description: 'Envío sin costo en tu próximo pedido.',
    tokenCost: 150,
    emoji: '🚚',
    isActive: false,
    redemptions: 12,
  },
]

const EMOJI_OPTIONS = ['☕','🎁','💸','🏋️','🍕','🍔','🍮','🚚','✂️','💄','📚','🎫','🍺','🌮','🍦','🎮','👟','🧴']

const emptyForm = { name: '', description: '', tokenCost: '', emoji: '🎁', isActive: true }

export default function ManagePrizes() {
  const [prizes,    setPrizes]   = useState(INITIAL_PRIZES)
  const [modalOpen, setModalOpen] = useState(false)
  const [editPrize, setEditPrize] = useState(null)
  const [form,      setForm]     = useState(emptyForm)
  const [deleting,  setDeleting] = useState(null)

  function openCreate() {
    setEditPrize(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  function openEdit(prize) {
    setEditPrize(prize)
    setForm({ ...prize, tokenCost: String(prize.tokenCost) })
    setModalOpen(true)
  }

  function handleSave() {
    if (!form.name || !form.tokenCost) return
    if (editPrize) {
      setPrizes((prev) =>
        prev.map((p) => p.id === editPrize.id
          ? { ...p, ...form, tokenCost: Number(form.tokenCost) }
          : p
        )
      )
    } else {
      setPrizes((prev) => [
        ...prev,
        { ...form, id: Date.now().toString(), tokenCost: Number(form.tokenCost), redemptions: 0 },
      ])
    }
    setModalOpen(false)
  }

  function handleToggle(id) {
    setPrizes((prev) =>
      prev.map((p) => p.id === id ? { ...p, isActive: !p.isActive } : p)
    )
  }

  function handleDelete(id) {
    setDeleting(id)
    setTimeout(() => {
      setPrizes((prev) => prev.filter((p) => p.id !== id))
      setDeleting(null)
    }, 400)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link to="/business" className="text-gray-500 text-sm hover:text-gray-300 mb-2 inline-block">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-black text-white">Premios y Recompensas</h1>
          <p className="text-gray-400 text-sm mt-1">
            Configurá qué pueden canjear tus clientes con sus tokens.
          </p>
        </div>
        <Button onClick={openCreate} size="md">
          + Agregar Premio
        </Button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center py-4">
          <p className="text-2xl font-black text-white">{prizes.length}</p>
          <p className="text-gray-400 text-xs mt-1">Total premios</p>
        </Card>
        <Card className="text-center py-4">
          <p className="text-2xl font-black text-accent">{prizes.filter(p => p.isActive).length}</p>
          <p className="text-gray-400 text-xs mt-1">Activos</p>
        </Card>
        <Card className="text-center py-4">
          <p className="text-2xl font-black text-primary">
            {prizes.reduce((a, p) => a + (p.redemptions || 0), 0)}
          </p>
          <p className="text-gray-400 text-xs mt-1">Total canjes</p>
        </Card>
      </div>

      {/* Prize grid */}
      <div className="grid sm:grid-cols-2 gap-4">
        {prizes.map((prize) => (
          <div
            key={prize.id}
            className={`glass rounded-2xl p-5 flex flex-col gap-4 border transition-all ${
              prize.isActive ? 'border-white/10' : 'border-white/5 opacity-60'
            } ${deleting === prize.id ? 'opacity-0 scale-95' : ''}`}
          >
            {/* Top row */}
            <div className="flex items-start justify-between gap-2">
              <span className="text-4xl">{prize.emoji}</span>
              <div className="flex items-center gap-2">
                <Badge variant={prize.isActive ? 'active' : 'inactive'} dot>
                  {prize.isActive ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <h3 className="text-white font-semibold text-lg leading-tight">{prize.name}</h3>
              <p className="text-gray-400 text-sm mt-1">{prize.description}</p>
            </div>

            {/* Cost + redemptions */}
            <div className="flex items-center justify-between text-sm">
              <TokenAmount amount={prize.tokenCost} size="sm" animate={false} />
              <span className="text-gray-500">{prize.redemptions} canjes</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
              <button
                onClick={() => handleToggle(prize.id)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                  prize.isActive
                    ? 'text-red-400 hover:bg-red-500/10 border border-red-500/20'
                    : 'text-accent hover:bg-accent/10 border border-accent/20'
                }`}
              >
                {prize.isActive ? 'Desactivar' : 'Activar'}
              </button>
              <button
                onClick={() => openEdit(prize)}
                className="px-3 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 border border-white/10 text-sm transition-all"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDelete(prize.id)}
                className="px-3 py-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 text-sm transition-all"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}

        {prizes.length === 0 && (
          <div className="sm:col-span-2 glass rounded-2xl p-12 text-center">
            <p className="text-5xl mb-3">🎁</p>
            <p className="text-gray-400">No hay premios configurados todavía.</p>
            <p className="text-sm text-gray-500 mt-1">
              Agregá premios para que tus clientes puedan canjear sus tokens.
            </p>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editPrize ? 'Editar Premio' : 'Nuevo Premio'}
      >
        <div className="space-y-5">
          {/* Emoji picker */}
          <div>
            <label className="block text-sm text-gray-300 mb-2 font-medium">
              Emoji del premio
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setForm({ ...form, emoji: em })}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                    form.emoji === em
                      ? 'bg-primary/30 border-2 border-primary'
                      : 'glass border border-white/10 hover:border-primary/30'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm text-gray-300 mb-1.5 font-medium">
              Nombre del premio *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ej: Café gratis"
              className="w-full glass rounded-xl px-4 py-3 text-white text-sm border border-white/10 focus:border-primary/50 focus:outline-none bg-transparent"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-gray-300 mb-1.5 font-medium">
              Descripción
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describí el premio en detalle…"
              rows={3}
              className="w-full glass rounded-xl px-4 py-3 text-white text-sm border border-white/10 focus:border-primary/50 focus:outline-none bg-transparent resize-none"
            />
          </div>

          {/* Token cost */}
          <div>
            <label className="block text-sm text-gray-300 mb-1.5 font-medium">
              Costo en tokens *
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                value={form.tokenCost}
                onChange={(e) => setForm({ ...form, tokenCost: e.target.value })}
                placeholder="100"
                className="w-full glass rounded-xl px-4 py-3 pr-16 text-white text-sm border border-white/10 focus:border-primary/50 focus:outline-none bg-transparent"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                🪙 LOYAL
              </span>
            </div>
          </div>

          {/* Active toggle */}
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-300 font-medium">Estado</label>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">
                {form.isActive ? 'Activo' : 'Inactivo'}
              </span>
              <button
                type="button"
                onClick={() => setForm({ ...form, isActive: !form.isActive })}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  form.isActive ? 'bg-accent' : 'bg-gray-600'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    form.isActive ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Preview */}
          {form.name && form.tokenCost && (
            <div className="glass rounded-xl p-4 border border-white/10">
              <p className="text-xs text-gray-500 mb-2">Vista previa</p>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{form.emoji}</span>
                <div>
                  <p className="text-white font-semibold">{form.name}</p>
                  <TokenAmount amount={form.tokenCost} size="sm" animate={false} />
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" fullWidth onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              fullWidth
              onClick={handleSave}
              disabled={!form.name || !form.tokenCost}
            >
              {editPrize ? 'Guardar cambios' : 'Crear premio'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
