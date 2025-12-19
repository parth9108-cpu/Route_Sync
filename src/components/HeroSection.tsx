import { ArrowRight, Clock, Sparkles, Target, Zap } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="pt-24 pb-12 px-6 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-blue-400/40 to-teal-400/30 blur-3xl" />
      <div className="absolute -bottom-48 -right-48 w-[640px] h-[640px] rounded-full bg-gradient-to-br from-orange-400/30 to-rose-400/30 blur-3xl" />

      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-slate-700 text-sm font-semibold">
            <Sparkles className="w-4 h-4 text-teal-600" />
            Route-first orchestration · Intelligence-driven dispatch
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mt-6 mb-5 tracking-tight">
            Route-first delivery,
            <span className="bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent"> engineered for multi-restaurant</span>
          </h1>

          <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            RouteSync restructures ordering around the courier’s route and real-time constraints—unlocking multi-restaurant baskets while protecting ETA, rider efficiency, and meal freshness.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
            <a
              href="#dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white px-6 py-3 font-semibold shadow-lg hover:shadow-xl transition"
            >
              View live dashboard
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#how"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/80 backdrop-blur-md border border-gray-200 text-gray-800 px-6 py-3 font-semibold shadow hover:shadow-lg transition"
            >
              How it works
              <Target className="w-4 h-4 text-teal-600" />
            </a>
          </div>
        </div>

        <div className="relative h-[420px] bg-gradient-to-br from-blue-100/80 to-teal-100/70 rounded-3xl shadow-2xl overflow-hidden border border-white/60">
          <svg className="w-full h-full" viewBox="0 0 1200 420" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="roadGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.35 }} />
                <stop offset="50%" style={{ stopColor: '#14b8a6', stopOpacity: 0.35 }} />
                <stop offset="100%" style={{ stopColor: '#f59e0b', stopOpacity: 0.35 }} />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d="M 90 320 Q 320 90, 620 210 T 1120 210"
              fill="none"
              stroke="url(#roadGradient)"
              strokeWidth="10"
              strokeDasharray="20,10"
              className="animate-dash"
              filter="url(#glow)"
            />

            <path
              d="M 90 320 Q 420 280, 620 210 T 1120 110"
              fill="none"
              stroke="url(#roadGradient)"
              strokeWidth="10"
              strokeDasharray="20,10"
              className="animate-dash-delay"
              filter="url(#glow)"
            />

            <circle cx="210" cy="270" r="34" fill="#ef4444" opacity="0.2">
              <animate attributeName="r" values="34;44;34" dur="2s" repeatCount="indefinite" />
            </circle>
            <text x="210" y="276" textAnchor="middle" fontSize="26" fill="#ef4444">
              🍕
            </text>

            <circle cx="520" cy="150" r="34" fill="#f59e0b" opacity="0.2">
              <animate attributeName="r" values="34;44;34" dur="2s" begin="0.5s" repeatCount="indefinite" />
            </circle>
            <text x="520" y="156" textAnchor="middle" fontSize="26" fill="#f59e0b">
              🍔
            </text>

            <circle cx="820" cy="190" r="34" fill="#10b981" opacity="0.2">
              <animate attributeName="r" values="34;44;34" dur="2s" begin="1s" repeatCount="indefinite" />
            </circle>
            <text x="820" y="196" textAnchor="middle" fontSize="26" fill="#10b981">
              🍜
            </text>

            <circle cx="1060" cy="160" r="40" fill="#3b82f6" opacity="0.25">
              <animate attributeName="r" values="40;50;40" dur="2s" repeatCount="indefinite" />
            </circle>
            <text x="1060" y="169" textAnchor="middle" fontSize="30" fill="#3b82f6">
              🏠
            </text>

            <g className="animate-rider-1">
              <circle cx="420" cy="210" r="26" fill="#f59e0b" opacity="0.92" />
              <text x="420" y="218" textAnchor="middle" fontSize="22">
                🛵
              </text>
            </g>

            <g className="animate-rider-2">
              <circle cx="310" cy="270" r="26" fill="#f59e0b" opacity="0.92" />
              <text x="310" y="278" textAnchor="middle" fontSize="22">
                🛵
              </text>
            </g>
          </svg>

          <div className="absolute top-6 left-6 right-6 flex flex-wrap gap-3">
            <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-semibold text-gray-800">2 active riders</span>
            </div>
            <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
              <Target className="w-4 h-4 text-teal-600" />
              <span className="text-sm font-semibold text-gray-800">3 restaurants in-route</span>
            </div>
            <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-800">avg delivery 10–18 min</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
