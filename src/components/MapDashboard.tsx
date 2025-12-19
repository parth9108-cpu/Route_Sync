import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { Clock, Lock, MapPin, ShieldCheck, User } from 'lucide-react';
import { api } from '../lib/api';
import OrderConsole from './OrderConsole';

type LatLng = [number, number];

interface Rider {
  id: string;
  name: string;
  position: LatLng;
  etaMin: number;
  routeLocked: boolean;
  status: 'enroute' | 'pickup' | 'dropoff';
  color: string;
  capacity: number;
  activeStops: number;
}

interface Stop {
  id: string;
  kind: 'restaurant' | 'customer';
  name: string;
  position: LatLng;
  emoji: string;
  color: string;
}

function emojiIcon(emoji: string, color: string) {
  return L.divIcon({
    className: 'emoji-marker',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:14px;background:rgba(255,255,255,0.92);border:1px solid rgba(148,163,184,0.55);box-shadow:0 10px 28px rgba(15,23,42,0.18)">
      <div style="font-size:18px;line-height:18px">${emoji}</div>
      <div style="position:absolute;inset:0;border-radius:14px;box-shadow:inset 0 0 0 2px ${color}33"></div>
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });
}

function riderIcon(color: string) {
  return L.divIcon({
    className: 'rider-marker',
    html: `<div style="position:relative;width:38px;height:38px;border-radius:16px;background:linear-gradient(135deg, ${color}, #0ea5e9);box-shadow:0 12px 32px rgba(2,132,199,0.25);display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,0.65)">
      <div style="font-size:18px">🛵</div>
      <div style="position:absolute;inset:-6px;border-radius:22px;border:2px solid ${color}33;filter:blur(0.2px)"></div>
    </div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });
}

const RIDER_COLORS = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#8b5cf6'];
const RESTAURANT_EMOJIS = ['🍕', '🍔', '🍜', '🥗', '🍣'];

export default function MapDashboard() {
  const [selectedRiderId, setSelectedRiderId] = useState<string>('');
  const [riders, setRiders] = useState<Rider[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.riders(), api.restaurants()])
      .then(([ridersRes, restaurantsRes]) => {
        if (cancelled) return;

        const mappedRiders: Rider[] = ridersRes.map((r, idx) => ({
          id: `R${idx + 1}`,
          name: r.name,
          position: [r.location.lat, r.location.lng],
          etaMin: 8 + idx * 5,
          routeLocked: r.active_stops > 0,
          status: r.active_stops > 0 ? 'pickup' : 'enroute',
          color: RIDER_COLORS[idx % RIDER_COLORS.length],
          capacity: r.capacity,
          activeStops: r.active_stops
        }));

        const restaurantStops: Stop[] = restaurantsRes.map((rest, idx) => ({
          id: rest._id,
          kind: 'restaurant',
          name: rest.name,
          position: [rest.location.lat, rest.location.lng],
          emoji: RESTAURANT_EMOJIS[idx % RESTAURANT_EMOJIS.length],
          color: RIDER_COLORS[idx % RIDER_COLORS.length]
        }));

        const customerStops: Stop[] = [
          { id: 'C1', kind: 'customer', name: 'Customer A', position: [40.748, -73.978], emoji: '🏠', color: '#3b82f6' },
          { id: 'C2', kind: 'customer', name: 'Customer B', position: [40.721, -74.008], emoji: '🏠', color: '#3b82f6' }
        ];

        setRiders(mappedRiders);
        setStops([...restaurantStops, ...customerStops]);
        setSelectedRiderId(mappedRiders[0]?.id ?? '');
      })
      .catch(() => {
        if (cancelled) return;
        setRiders([]);
        setStops([
          { id: 'C1', kind: 'customer', name: 'Customer A', position: [40.748, -73.978], emoji: '🏠', color: '#3b82f6' },
          { id: 'C2', kind: 'customer', name: 'Customer B', position: [40.721, -74.008], emoji: '🏠', color: '#3b82f6' }
        ]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedRider = riders.find((r) => r.id === selectedRiderId) ?? riders[0];

  const routes = useMemo(() => {
    const restaurants = stops.filter((s) => s.kind === 'restaurant');
    const customers = stops.filter((s) => s.kind === 'customer');
    if (riders.length === 0 || customers.length === 0) return [];

    return riders.map((r, idx) => {
      const restaurant = restaurants[idx % Math.max(1, restaurants.length)];
      const customer = customers[idx % customers.length];

      const path: LatLng[] = restaurant
        ? [r.position, restaurant.position, customer.position]
        : [r.position, customer.position];

      return { id: r.id, path, color: r.color };
    });
  }, [riders, stops]);

  return (
    <section id="dashboard" className="py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="section-title">Live Route Dashboard</h2>
          <p className="section-subtitle max-w-3xl mx-auto mt-4">
            A frontend-only operations view: riders, restaurants, and customers visualized on a real map with route overlays and route-lock status.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <div className="surface overflow-hidden">
              <div className="h-[620px] relative">
                <MapContainer
                  center={[40.736, -73.991]}
                  zoom={13}
                  scrollWheelZoom={false}
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {routes.map((r) => (
                    <Polyline
                      key={r.id}
                      positions={r.path}
                      pathOptions={{ color: r.color, weight: r.id === selectedRiderId ? 6 : 4, opacity: r.id === selectedRiderId ? 0.9 : 0.5 }}
                    />
                  ))}

                  {stops.map((s) => (
                    <Marker key={s.id} position={s.position} icon={emojiIcon(s.emoji, s.color)}>
                      <Tooltip direction="top" offset={[0, -12]} opacity={1}>
                        <div className="text-sm font-semibold">{s.name}</div>
                        <div className="text-xs text-slate-600">{s.kind === 'restaurant' ? 'Restaurant' : 'Customer'}</div>
                      </Tooltip>
                    </Marker>
                  ))}

                  {riders.map((r) => (
                    <Marker key={r.id} position={r.position} icon={riderIcon(r.color)} eventHandlers={{ click: () => setSelectedRiderId(r.id) }}>
                      <Tooltip direction="top" offset={[0, -12]} opacity={1}>
                        <div className="text-sm font-semibold">{r.id} · {r.name}</div>
                        <div className="text-xs text-slate-600">ETA {r.etaMin} min · {r.routeLocked ? 'Route locked' : 'Flexible'}</div>
                      </Tooltip>
                    </Marker>
                  ))}
                </MapContainer>

                <div className="absolute top-4 left-4 right-4 flex flex-wrap gap-3 pointer-events-none">
                  <div className="glass rounded-2xl px-4 py-2 flex items-center gap-2 pointer-events-auto">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-semibold text-slate-800">ETA safety gate: enabled</span>
                  </div>
                  <div className="glass rounded-2xl px-4 py-2 flex items-center gap-2 pointer-events-auto">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-slate-800">{stops.filter((s) => s.kind === 'restaurant').length} restaurants · {stops.filter((s) => s.kind === 'customer').length} customers</span>
                  </div>
                </div>

                <div className="absolute bottom-4 left-4 glass rounded-2xl px-4 py-3 text-sm text-slate-800 pointer-events-none">
                  <div className="font-semibold">Legend</div>
                  <div className="mt-1 grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-700">
                    <div>🛵 Rider</div>
                    <div>🍕🍔🍜 Restaurant</div>
                    <div>🏠 Customer</div>
                    <div>Line = route</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="surface p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-600">Selected rider</div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">{selectedRider?.id ?? '—'} · {selectedRider?.name ?? '—'}</div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${selectedRider?.routeLocked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                  {selectedRider?.routeLocked ? 'Route locked' : 'Flexible'}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-5">
                <div className="glass rounded-2xl p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Clock className="w-4 h-4 text-orange-500" /> ETA
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">{selectedRider?.etaMin ?? 0}m</div>
                </div>
                <div className="glass rounded-2xl p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <User className="w-4 h-4 text-blue-600" /> Stops
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">{selectedRider?.activeStops ?? 0}</div>
                </div>
                <div className="glass rounded-2xl p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Lock className="w-4 h-4 text-emerald-600" /> Cap
                  </div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">{selectedRider?.capacity ?? 0}</div>
                </div>
              </div>

              <div className="mt-5">
                <div className="text-sm font-semibold text-slate-700 mb-2">Riders</div>
                <div className="space-y-2">
                  {riders.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRiderId(r.id)}
                      className={`w-full text-left rounded-2xl px-4 py-3 border transition shadow-sm hover:shadow-md ${
                        r.id === selectedRiderId ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${r.color}22`, border: `1px solid ${r.color}44` }}>
                            <span className="text-base">🛵</span>
                          </div>
                          <div>
                            <div className={`text-sm font-bold ${r.id === selectedRiderId ? 'text-white' : 'text-slate-900'}`}>{r.id} · {r.name}</div>
                            <div className={`text-xs ${r.id === selectedRiderId ? 'text-slate-200' : 'text-slate-600'}`}>ETA {r.etaMin}m · stops {r.activeStops}</div>
                          </div>
                        </div>
                        <div className={`text-xs font-bold px-2 py-1 rounded-full ${r.routeLocked ? (r.id === selectedRiderId ? 'bg-emerald-500/25 text-emerald-100' : 'bg-emerald-100 text-emerald-700') : (r.id === selectedRiderId ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700')}`}> 
                          {r.routeLocked ? 'Locked' : 'Flex'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <OrderConsole stops={stops.map((s) => ({ id: s.id, name: s.name, kind: s.kind, position: s.position }))} />

            <div className="surface p-6">
              <div className="text-sm font-semibold text-slate-700">Live constraints</div>
              <div className="mt-3 space-y-3">
                <div className="glass rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-900">ETA safety gate</div>
                    <div className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full">PASS</div>
                  </div>
                  <div className="mt-2 text-xs text-slate-600">Only stops that keep the predicted delivery window safe are admitted.</div>
                </div>
                <div className="glass rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-900">Prep-time alignment</div>
                    <div className="text-xs font-bold text-teal-700 bg-teal-100 px-2 py-1 rounded-full">SYNC</div>
                  </div>
                  <div className="mt-2 text-xs text-slate-600">Pickups are timed so food is ready when riders arrive.</div>
                </div>
                <div className="glass rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-900">Route quality score</div>
                    <div className="text-xs font-bold text-orange-700 bg-orange-100 px-2 py-1 rounded-full">94/100</div>
                  </div>
                  <div className="mt-2 text-xs text-slate-600">Balances freshness, travel time, and rider utilization.</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
