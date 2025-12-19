import { Navigation as NavIcon } from 'lucide-react';

interface NavigationProps {
  isOptimizing: boolean;
}

export default function Navigation({ isOptimizing }: NavigationProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
            <NavIcon className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
            RouteSync
          </span>
        </div>

        <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700">
          <a className="hover:text-slate-900 transition" href="#dashboard">Dashboard</a>
          <a className="hover:text-slate-900 transition" href="#how">How it works</a>
          <a className="hover:text-slate-900 transition" href="#impact">Impact</a>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 glass rounded-full px-4 py-2">
            <div className={`w-2 h-2 rounded-full ${isOptimizing ? 'bg-orange-500 animate-pulse' : 'bg-green-500'}`} />
            <span className="text-sm font-medium text-gray-800">
              {isOptimizing ? 'Optimizing routes' : 'Live'}
            </span>
          </div>

          <a
            href="#dashboard"
            className="inline-flex items-center justify-center rounded-xl bg-slate-900 text-white px-4 py-2 text-sm font-semibold shadow hover:shadow-lg transition"
          >
            Open console
          </a>
        </div>
      </div>
    </nav>
  );
}
