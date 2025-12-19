import { useEffect, useState } from 'react';
import Navigation from './components/Navigation';
import HeroSection from './components/HeroSection';
import CommandCenter from './components/CommandCenter';
import MapDashboard from './components/MapDashboard';
import HowItWorks from './components/HowItWorks';
import MetricsDashboard from './components/MetricsDashboard';
import Footer from './components/Footer';

function App() {
  const [isOptimizing, setIsOptimizing] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsOptimizing((prev) => !prev);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-teal-50">
      <Navigation isOptimizing={isOptimizing} />
      <HeroSection />
      <CommandCenter />
      <MapDashboard />
      <HowItWorks />
      <MetricsDashboard />
      <Footer />
    </div>
  );
}

export default App;
