import { Gauge, Layers, Lock, Sparkles, Timer, Truck } from 'lucide-react';

const cards = [
  {
    icon: Lock,
    title: 'Route Lock + Guardrails',
    description:
      'Once a rider commits, RouteSync holds the route stable and only admits new pickups if they stay within the ETA safety gate.',
    gradient: 'from-emerald-500 to-teal-500',
    chips: ['SLA safe', 'Low churn', 'Predictable handoff']
  },
  {
    icon: Layers,
    title: 'Multi-Restaurant Baskets',
    description:
      'Unlock multi-store ordering without the chaos—baskets are assembled by route feasibility, not by proximity alone.',
    gradient: 'from-blue-500 to-indigo-500',
    chips: ['Smart batching', 'Staging', 'Prep-time aware']
  },
  {
    icon: Gauge,
    title: 'Intelligence-Driven Dispatch',
    description:
      'Continuously scores candidate stops with real-time constraints, balancing customer freshness with rider utilization.',
    gradient: 'from-orange-500 to-rose-500',
    chips: ['Constraint scoring', 'Risk checks', 'Route quality']
  }
];

export default function CommandCenter() {
  return (
    <section className="py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="section-title">
            Operations <span className="bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">Command Center</span>
          </h2>
          <p className="section-subtitle max-w-3xl mx-auto mt-4">
            RouteSync is a route-first, intelligence-driven delivery orchestration system—built to enable efficient multi-restaurant ordering without compromising delivery time, rider efficiency, or customer experience.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {cards.map((c) => (
            <div key={c.title} className="surface p-7 relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-gradient-to-br opacity-20 blur-2xl pointer-events-none" />
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${c.gradient} flex items-center justify-center shadow-lg`}
              >
                <c.icon className="w-7 h-7 text-white" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mt-5">{c.title}</h3>
              <p className="text-gray-600 mt-2 leading-relaxed">{c.description}</p>

              <div className="flex flex-wrap gap-2 mt-5">
                {c.chips.map((chip) => (
                  <span
                    key={chip}
                    className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="glass rounded-2xl p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Timer className="w-4 h-4 text-orange-500" />
                    ETA Gate
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">≤ 28m</div>
                </div>
                <div className="glass rounded-2xl p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Truck className="w-4 h-4 text-teal-500" />
                    Utilization
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">91%</div>
                </div>
                <div className="glass rounded-2xl p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    Freshness
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">A+</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
