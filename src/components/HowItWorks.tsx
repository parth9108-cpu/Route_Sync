import { Route, Shield, Clock, Zap } from 'lucide-react';

export default function HowItWorks() {
  const features = [
    {
      icon: Route,
      title: 'Route-First Ordering',
      description: 'Orders are grouped by delivery routes, not individual restaurants, ensuring efficient multi-stop journeys.',
      color: 'from-blue-500 to-teal-500'
    },
    {
      icon: Shield,
      title: 'ETA Safety Gate',
      description: 'Only show restaurants that fit within the optimized delivery window, preventing delays before they happen.',
      color: 'from-teal-500 to-green-500'
    },
    {
      icon: Clock,
      title: 'Time-Synchronized Pickups',
      description: 'Smart coordination ensures food is ready exactly when riders arrive, minimizing wait time at restaurants.',
      color: 'from-orange-500 to-yellow-500'
    },
    {
      icon: Zap,
      title: 'Real-Time Optimization',
      description: 'Continuously adapts routes based on traffic, order volume, and restaurant prep times for maximum efficiency.',
      color: 'from-pink-500 to-rose-500'
    }
  ];

  return (
    <section id="how" className="py-16 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            How RouteSync Works
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Revolutionary route-first technology that transforms food delivery from the ground up
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-gray-200"
            >
              <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
