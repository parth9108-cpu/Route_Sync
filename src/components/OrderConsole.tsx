import { useEffect, useMemo, useState } from 'react';
import { api, setToken, type MrRecommendationsOut } from '../lib/api';
import { connectWs } from '../lib/ws';

type Stop = {
  id: string;
  name: string;
  kind: 'restaurant' | 'customer';
  position: [number, number];
};

type Order = {
  _id: string;
  status: string;
  rider_id: string | null;
  primary_restaurant_id: string;
  secondary_restaurant_ids: string[];
  created_at: string;
};

export default function OrderConsole({ stops }: { stops: Stop[] }) {
  const restaurants = useMemo(() => stops.filter((s) => s.kind === 'restaurant'), [stops]);
  const customers = useMemo(() => stops.filter((s) => s.kind === 'customer'), [stops]);

  const [email, setEmail] = useState('admin@routesync.local');
  const [password, setPassword] = useState('admin123');
  const [authError, setAuthError] = useState<string>('');
  const [isAuthed, setIsAuthed] = useState<boolean>(() => !!localStorage.getItem('access_token'));

  const [primaryId, setPrimaryId] = useState<string>('');
  const [secondaryIds, setSecondaryIds] = useState<string[]>([]);
  const [customerId, setCustomerId] = useState<string>('C1');

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersError, setOrdersError] = useState<string>('');

  const [mrOut, setMrOut] = useState<MrRecommendationsOut | null>(null);
  const [mrError, setMrError] = useState<string>('');
  const [mrLoading, setMrLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isAuthed) return;

    let cancelled = false;
    api
      .listOrders()
      .then((o) => {
        if (cancelled) return;
        setOrders(o as unknown as Order[]);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setOrdersError(e instanceof Error ? e.message : 'Failed to load orders');
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthed]);

  useEffect(() => {
    const ws = connectWs((msg) => {
      if (msg.type === 'order.created' || msg.type === 'order.updated') {
        const order = (msg as { order: Order }).order;
        setOrders((prev) => {
          const idx = prev.findIndex((o) => o._id === order._id);
          if (idx === -1) return [order, ...prev];
          const next = prev.slice();
          next[idx] = order;
          return next;
        });
      }
    });

    return () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    if (!primaryId && restaurants.length > 0) setPrimaryId(restaurants[0].id);
  }, [primaryId, restaurants]);

  async function onLogin() {
    setAuthError('');
    try {
      const token = await api.login(email, password);
      setToken(token.access_token);
      setIsAuthed(true);
      setOrdersError('');
    } catch (e: unknown) {
      setIsAuthed(false);
      setToken(null);
      setAuthError(e instanceof Error ? e.message : 'Login failed');
    }
  }

  function onLogout() {
    setToken(null);
    setIsAuthed(false);
    setOrders([]);
    setOrdersError('');
  }

  async function onCreateOrder() {
    if (!isAuthed) return;
    if (!primaryId) return;

    const customer = customers.find((c) => c.id === customerId) ?? customers[0];
    if (!customer) return;

    await api.createOrder({
      primary_restaurant_id: primaryId,
      secondary_restaurant_ids: secondaryIds,
      customer_location: { lat: customer.position[0], lng: customer.position[1] },
    });

    setSecondaryIds([]);
  }

  async function onGetRecommendations() {
    setMrError('');
    setMrOut(null);
    if (!primaryId) return;

    const customer = customers.find((c) => c.id === customerId) ?? customers[0];
    if (!customer) return;

    setMrLoading(true);
    try {
      const out = await api.mrRecommendations({
        primary_restaurant_id: primaryId,
        customer_location: { lat: customer.position[0], lng: customer.position[1] },
        buffer_m: 300,
        tolerance_sec: 120,
      });
      setMrOut(out);
    } catch (e: unknown) {
      setMrError(e instanceof Error ? e.message : 'Failed to fetch recommendations');
    } finally {
      setMrLoading(false);
    }
  }

  async function onUpdateStatus(orderId: string, status: string) {
    if (!isAuthed) return;
    await api.updateOrderStatus(orderId, status);
  }

  return (
    <div className="surface p-6">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-700">Console</div>
        {isAuthed ? (
          <button onClick={onLogout} className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            Logout
          </button>
        ) : null}
      </div>

      {!isAuthed ? (
        <div className="mt-4 space-y-3">
          <div className="text-xs text-slate-600">Login (seeded accounts)</div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="email" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="password" />
          <button onClick={onLogin} className="w-full rounded-xl bg-slate-900 text-white px-4 py-2 text-sm font-semibold shadow hover:shadow-lg transition">
            Login
          </button>
          {authError ? <div className="text-xs text-rose-600 break-words">{authError}</div> : null}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div>
            <div className="text-sm font-semibold text-slate-700">Create order</div>
            <div className="mt-2 space-y-2">
              <select value={primaryId} onChange={(e) => setPrimaryId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>

              <div className="text-xs font-semibold text-slate-600">Secondary restaurants</div>
              <div className="space-y-1">
                {restaurants
                  .filter((r) => r.id !== primaryId)
                  .map((r) => (
                    <label key={r.id} className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={secondaryIds.includes(r.id)}
                        onChange={(e) => {
                          setSecondaryIds((prev) => (e.target.checked ? [...prev, r.id] : prev.filter((x) => x !== r.id)));
                        }}
                      />
                      {r.name}
                    </label>
                  ))}
              </div>

              <div className="text-xs font-semibold text-slate-600">Customer</div>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button onClick={onCreateOrder} className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white px-4 py-2 text-sm font-semibold shadow hover:shadow-lg transition">
                Create order
              </button>

              <button
                onClick={onGetRecommendations}
                className="w-full rounded-xl bg-white text-slate-800 px-4 py-2 text-sm font-semibold shadow hover:shadow-lg transition border border-slate-200"
              >
                {mrLoading ? 'Checking ETA-safe options…' : 'Get MR recommendations'}
              </button>

              {mrError ? <div className="text-xs text-rose-600 break-words">{mrError}</div> : null}

              {mrOut ? (
                <div className="glass rounded-2xl p-3">
                  <div className="text-xs font-bold text-slate-800">ETA safety gate</div>
                  <div className="mt-1 text-[11px] text-slate-600">Base ETA: {Math.round(mrOut.base_eta_sec / 60)} min</div>
                  <div className="mt-2 space-y-2">
                    {mrOut.recommendations.slice(0, 5).map((r) => (
                      <div key={r.restaurant._id} className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{r.restaurant.name}</div>
                          <div className="text-[11px] text-slate-600">
                            Detour +{Math.max(0, Math.round(r.detour_added_sec / 60))} min · Corridor {Math.round(r.corridor_distance_m)}m
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSecondaryIds((prev) => (prev.includes(r.restaurant._id) ? prev : [...prev, r.restaurant._id]));
                          }}
                          className="text-[11px] font-bold px-2 py-1 rounded-full bg-slate-900 text-white"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                    {mrOut.recommendations.length === 0 ? (
                      <div className="text-xs text-slate-600">No ETA-safe on-route restaurants found for current settings.</div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-700">Orders</div>
            {ordersError ? <div className="text-xs text-rose-600 break-words mt-2">{ordersError}</div> : null}
            <div className="mt-2 space-y-2 max-h-72 overflow-auto pr-1">
              {orders.map((o) => (
                <div key={o._id} className="glass rounded-2xl p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-slate-800">{o._id.slice(0, 8)} · {o.status}</div>
                    <div className="text-[10px] text-slate-600">{new Date(o.created_at).toLocaleTimeString()}</div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {['created', 'pickup', 'enroute', 'dropoff', 'delivered'].map((s) => (
                      <button
                        key={s}
                        onClick={() => onUpdateStatus(o._id, s)}
                        className={`text-[11px] font-bold px-2 py-1 rounded-full border ${o.status === s ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {orders.length === 0 ? <div className="text-xs text-slate-600">No orders yet</div> : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
