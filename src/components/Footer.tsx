import { Navigation as NavIcon, ShieldCheck, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="py-12 px-6 bg-slate-950 text-slate-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
              <NavIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xl font-bold">RouteSync</div>
              <div className="text-sm text-slate-300">Route-first delivery orchestration</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <div className="font-semibold text-slate-200 mb-2">Product</div>
              <ul className="space-y-1 text-slate-300">
                <li>Live Dashboard</li>
                <li>ETA Safety Gate</li>
                <li>Route Lock</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-slate-200 mb-2">Use cases</div>
              <ul className="space-y-1 text-slate-300">
                <li>Multi-restaurant baskets</li>
                <li>Batching & staging</li>
                <li>Courier efficiency</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-slate-200 mb-2">Trust</div>
              <ul className="space-y-2 text-slate-300">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  SLA guardrails
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-300" />
                  Intelligence-driven
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-slate-400">
          <div>© {new Date().getFullYear()} RouteSync. Frontend prototype.</div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            Demo environment
          </div>
        </div>
      </div>
    </footer>
  );
}
