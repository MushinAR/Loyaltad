import { useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card.jsx'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import Modal from '../../components/ui/Modal.jsx'

const INITIAL_RULES = [
  {
    id: '1',
    name: 'Compra mayor a $500',
    description: 'El cliente recibe tokens por cada compra que supere los $500.',
    tokensReward: 50,
    isActive: true,
  },
  {
    id: '2',
    name: 'Visita diaria',
    description: 'Check-in diario al negocio. Máximo una vez por día.',
    tokensReward: 10,
    isActive: true,
  },
  {
    id: '3',
    name: 'Referido nuevo cliente',
    description: 'El cliente gana tokens cuando refiere a alguien que se une al programa.',
    tokensReward: 100,
    isActive: true,
  },
  {
    id: '4',
    name: 'Cumpleaños',
    description: 'Tokens especiales el día de cumpleaños del cliente.',
    tokensReward: 75,
    isActive: false,
  },
]

const emptyForm = { name: '', description: '', tokensReward: '', isActive: true }

export default function ManageRules() {
  const [rules,     setRules]    = useState(INITIAL_RULES)
  const [modalOpen, setModalOpen] = useState(false)
  const [editRule,  setEditRule]  = useState(null) // null = create, obj = edit
  const [form,      setForm]      = useState(emptyForm)
  const [deleting,  setDeleting]  = useState(null)

  function openCreate() {
    setEditRule(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  function openEdit(rule) {
    setEditRule(rule)
    setForm({ ...rule, tokensReward: String(rule.tokensReward) })
    setModalOpen(true)
  }

  function handleSave() {
    if (!form.name || !form.tokensReward) return
    if (editRule) {
      setRules((prev) =>
        prev.map((r) => r.id === editRule.id
          ? { ...r, ...form, tokensReward: Number(form.tokensReward) }
          : r
        )
      )
    } else {
      setRules((prev) => [
        ...prev,
        { ...form, id: Date.now().toString(), tokensReward: Number(form.tokensReward) },
      ])
    }
    setModalOpen(false)
  }

  function handleToggle(id) {
    setRules((prev) =>
      prev.map((r) => r.id === id ? { ...r, isActive: !r.isActive } : r)
    )
  }

  function handleDelete(id) {
    setDeleting(id)
    setTimeout(() => {
      setRules((prev) => prev.filter((r) => r.id !== id))
      setDeleting(null)
    }, 400)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link to="/business" className="text-gray-500 text-sm hover:text-gray-300 mb-2 inline-block">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-black text-white">Reglas de Fidelización</h1>
          <p className="text-gray-400 text-sm mt-1">
            Definí qué acciones otorgan tokens a tus clientes.
          </p>
        </div>
        <Button onClick={openCreate} size="md">
          + Agregar Regla
        </Button>
      </div>

      {/* Rules table */}
      <div className="space-y-3">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`glass rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all ${
              deleting === rule.id ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="text-white font-semibold">{rule.name}</h3>
                <Badge variant={rule.isActive ? 'active' : 'inactive'} dot>
                  {rule.isActive ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>
              <p className="text-gray-400 text-sm mt-1">{rule.description}</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {/* Token reward */}
              <div className="glass px-3 py-2 rounded-xl border border-primary/20 text-center min-w-[70px]">
                <p className="text-primary font-black text-lg leading-none">{rule.tokensReward}</p>
                <p className="text-xs text-gray-500 mt-0.5">🪙 tokens</p>
              </div>

              {/* Toggle */}
              <button
                onClick={() => handleToggle(rule.id)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  rule.isActive ? 'bg-accent' : 'bg-gray-600'
                }`}
                title={rule.isActive ? 'Desactivar' : 'Activar'}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    rule.isActive ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>

              {/* Edit */}
              <button
                onClick={() => openEdit(rule)}
                className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-white/5 transition-colors"
                title="Editar"
              >
                ✏️
              </button>

              {/* Delete */}
              <button
                onClick={() => handleDelete(rule.id)}
                className="text-gray-400 hover:text-red-400 p-2 rounded-xl hover:bg-red-500/10 transition-colors"
                title="Eliminar"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}

        {rules.length === 0 && (
          <div className="glass rounded-2xl p-12 text-center">
            <p className="text-4xl mb-3">⚙️</p>
            <p className="text-gray-400">No hay reglas configuradas.</p>
            <p className="text-sm text-gray-500 mt-1">
              Agregá tu primera regla para empezar a otorgar tokens.
            </p>
          </div>
        )}
      </div>

      {/* Summary */}
      <Card className="flex flex-wrap gap-4 items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm">Reglas activas</p>
          <p className="text-white font-bold text-xl">{rules.filter((r) => r.isActive).length} / {rules.length}</p>
        </div>
        <div>
          <p className="text-gray-400 text-sm">Tokens por acción (promedio)</p>
          <p className="text-primary font-bold text-xl">
            {rules.length > 0
              ? Math.round(rules.reduce((a, r) => a + r.tokensReward, 0) / rules.length)
              : 0} 🪙
          </p>
        </div>
        <div>
          <p className="text-gray-400 text-sm">Acción más generosa</p>
          <p className="text-accent font-bold text-sm">
            {rules.length > 0
              ? rules.reduce((best, r) => r.tokensReward > best.tokensReward ? r : best, rules[0]).name
              : '—'}
          </p>
        </div>
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRule ? 'Editar Regla' : 'Nueva Regla'}
      >
        <div className="space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm text-gray-300 mb-1.5 font-medium">
              Nombre de la acción *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ej: Compra mayor a $500"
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
              placeholder="Describí cuándo se aplica esta regla…"
              rows={3}
              className="w-full glass rounded-xl px-4 py-3 text-white text-sm border border-white/10 focus:border-primary/50 focus:outline-none bg-transparent resize-none"
            />
          </div>

          {/* Tokens */}
          <div>
            <label className="block text-sm text-gray-300 mb-1.5 font-medium">
              Tokens a otorgar *
            </label>
            <input
              type="number"
              min="1"
              value={form.tokensReward}
              onChange={(e) => setForm({ ...form, tokensReward: e.target.value })}
              placeholder="50"
              className="w-full glass rounded-xl px-4 py-3 text-white text-sm border border-white/10 focus:border-primary/50 focus:outline-none bg-transparent"
            />
          </div>

          {/* Active toggle */}
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-300 font-medium">Estado</label>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">
                {form.isActive ? 'Activa' : 'Inactiva'}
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

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" fullWidth onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              fullWidth
              onClick={handleSave}
              disabled={!form.name || !form.tokensReward}
            >
              {editRule ? 'Guardar cambios' : 'Crear regla'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
