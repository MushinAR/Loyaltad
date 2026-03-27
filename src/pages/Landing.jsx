import { Link } from 'react-router-dom'

const features = [
  {
    emoji: '🪙',
    title: 'Para Clientes',
    subtitle: 'Tus puntos son tuyos. Para siempre. En Bitcoin.',
    description:
      'Acumulá tokens LOYAL en cada compra o visita. Son tuyos: nadie te los puede quitar, vencen ni bloquear. Canjeálos por premios reales.',
    color: 'border-primary/30 hover:border-primary/60',
    gradient: 'from-primary/10 to-transparent',
  },
  {
    emoji: '🏪',
    title: 'Para Empresas',
    subtitle: 'Fidelizá clientes con recompensas que valen de verdad.',
    description:
      'Creá tu programa de lealtad en minutos. Definí reglas, emitís tokens y monitoreás el engagement de tus clientes en tiempo real.',
    color: 'border-accent/30 hover:border-accent/60',
    gradient: 'from-accent/10 to-transparent',
  },
  {
    emoji: '⚡',
    title: 'Tecnología',
    subtitle: 'Powered by Rootstock — Bitcoin + Smart Contracts.',
    description:
      'Rootstock hereda la seguridad de la red Bitcoin con la flexibilidad de los smart contracts EVM. Rápido, barato y descentralizado.',
    color: 'border-yellow-500/30 hover:border-yellow-500/60',
    gradient: 'from-yellow-500/10 to-transparent',
  },
]

const useCases = [
  { emoji: '☕', label: 'Cafeterías'     },
  { emoji: '🍽️', label: 'Restaurantes'   },
  { emoji: '💪', label: 'Gimnasios'      },
  { emoji: '🎯', label: 'Objetivos'      },
  { emoji: '🛒', label: 'Comercios'      },
  { emoji: '💇', label: 'Estética'       },
  { emoji: '📚', label: 'Educación'      },
  { emoji: '🏨', label: 'Hotelería'      },
]

const stats = [
  { value: '300+', label: 'TPS en Rootstock', icon: '⚡' },
  { value: '100%', label: 'Propiedad del usuario', icon: '🔐' },
  { value: 'BTC',  label: 'Seguridad Bitcoin', icon: '🪙' },
]

export default function Landing() {
  return (
    <div className="hero-gradient min-h-screen">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative px-4 pt-24 pb-32 text-center overflow-hidden">
        {/* Decorative glow blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto animate-slide-up">
          {/* Tagline pill */}
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-gray-300 border border-white/10 mb-8">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            ⚡ Powered by Rootstock · Seguridad Bitcoin
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-7xl font-black leading-tight mb-6">
            <span className="text-gradient-orange">Loyaltad</span>
            <br />
            <span className="text-white">en Bitcoin.</span>
            <br />
            <span className="text-gray-400 text-3xl md:text-5xl font-bold">
              Para negocios reales.
            </span>
          </h1>

          <p className="text-gray-400 text-xl md:text-2xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Creá o participá en programas de fidelización descentralizados.
            Tus tokens viven en la blockchain y son tuyos para siempre.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/connect?role=client"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-orange-500 text-white font-bold px-8 py-4 rounded-2xl text-lg btn-glow transition-all active:scale-95"
            >
              🪙 Soy Cliente
            </Link>
            <Link
              to="/connect?role=business"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border-2 border-accent text-accent hover:bg-accent hover:text-dark font-bold px-8 py-4 rounded-2xl text-lg transition-all active:scale-95"
            >
              🏪 Soy Empresa
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <section className="px-4 pb-20">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-3 md:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="glass rounded-2xl p-4 md:p-6 text-center border border-white/5"
            >
              <div className="text-2xl md:text-3xl mb-2">{stat.icon}</div>
              <div className="text-2xl md:text-4xl font-black text-gradient-orange">
                {stat.value}
              </div>
              <div className="text-gray-400 text-xs md:text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section className="px-4 py-20 bg-gradient-to-b from-transparent to-secondary/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Una plataforma. Tres mundos.
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Loyaltad conecta clientes y negocios con la tecnología de Bitcoin.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className={`glass rounded-2xl p-7 border card-hover bg-gradient-to-br ${f.gradient} ${f.color} transition-all`}
              >
                <div className="text-5xl mb-5">{f.emoji}</div>
                <h3 className="text-xl font-bold text-white mb-1">{f.title}</h3>
                <p className="text-primary text-sm font-medium mb-3">{f.subtitle}</p>
                <p className="text-gray-400 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Use Cases ─────────────────────────────────────────────────────── */}
      <section className="px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Funciona para todo tipo de negocio
          </h2>
          <p className="text-gray-400 mb-12">
            Cualquier negocio puede lanzar su programa en minutos.
          </p>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
            {useCases.map((uc) => (
              <div
                key={uc.label}
                className="glass rounded-xl p-3 flex flex-col items-center gap-2 hover:border-primary/30 transition-all card-hover"
              >
                <span className="text-3xl">{uc.emoji}</span>
                <span className="text-xs text-gray-400">{uc.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────── */}
      <section className="px-4 py-20 bg-gradient-to-b from-transparent to-secondary/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-14">
            ¿Cómo funciona?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                emoji: '🔐',
                title: 'Conectá tu wallet',
                desc: 'Usá XO Connect o cualquier wallet compatible con RSK.',
              },
              {
                step: '02',
                emoji: '🪙',
                title: 'Ganá tokens',
                desc: 'Escanéa el QR del negocio después de cada compra o visita.',
              },
              {
                step: '03',
                emoji: '🎁',
                title: 'Canjeá premios',
                desc: 'Usá tus tokens para obtener descuentos y productos gratis.',
              },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-2xl">
                  {item.emoji}
                </div>
                <div className="text-xs font-mono text-primary">{item.step}</div>
                <h3 className="text-white font-bold text-lg">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ────────────────────────────────────────────────────── */}
      <section className="px-4 py-24 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="text-6xl mb-6">⛓️</div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Empezá hoy. Es gratis.
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Conectá tu wallet y comenzá a acumular o emitir tokens en minutos.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/connect?role=client"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-orange-500 text-white font-bold px-8 py-4 rounded-2xl text-lg btn-glow transition-all"
            >
              Comenzar como Cliente
            </Link>
            <Link
              to="/connect?role=business"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all"
            >
              Registrar mi Negocio
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
