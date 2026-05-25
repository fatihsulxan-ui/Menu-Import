import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, Clock, CheckCircle, ChefHat, XCircle, LogOut,
  UtensilsCrossed, AlertCircle, Wifi
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useInterval } from "@/hooks/use-interval";
import { useLocation } from "wouter";

const API_BASE = "/api";

/* ─── LOGIN ──────────────────────────────────────────────────── */
export default function WaiterPage() {
  const [pin, setPin]       = useState("");
  const [isLogged, setIsLogged] = useState(false);
  const [error, setError]   = useState("");
  const [shake, setShake]   = useState(false);
  const [, navigate]        = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "1234") { setIsLogged(true); setError(""); }
    else {
      setError("Hatalı PIN. Tekrar deneyin.");
      setPin(""); setShake(true); setTimeout(() => setShake(false), 500);
    }
  };

  if (!isLogged) {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-br from-[#F8F5F0] to-[#EDE8E2] flex items-center justify-center p-4">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[400px] h-[400px] rounded-full bg-[#C1440E]/6" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full bg-[#1B2A4A]/5" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-sm"
        >
          <div className="bg-white rounded-3xl shadow-2xl shadow-stone-200/80 overflow-hidden">
            {/* Brand strip */}
            <div className="bg-[#1B2A4A] px-8 py-7 text-center">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-white font-bold text-xl tracking-wide">Garson Paneli</h1>
              <p className="text-white/40 text-xs mt-1">AL-RISALA</p>
            </div>

            {/* Form */}
            <div className="px-8 py-7 space-y-4">
              <p className="text-center text-stone-400 text-sm">PIN kodunuzu girin</p>
              <motion.input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="• • • •"
                animate={shake ? { x: [-6, 6, -5, 5, -3, 3, 0] } : {}}
                transition={{ duration: 0.4 }}
                className="w-full bg-stone-50 border-2 border-stone-200 focus:border-[#1B2A4A] text-center text-4xl tracking-[0.6em] text-[#1B2A4A] rounded-2xl py-5 outline-none transition-colors font-bold placeholder:text-stone-300 placeholder:text-2xl placeholder:tracking-[0.5em]"
                autoFocus
              />
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                  </motion.div>
                )}
              </AnimatePresence>
              <button onClick={handleLogin as any} disabled={!pin}
                className="w-full bg-[#1B2A4A] hover:bg-[#243760] text-white font-bold py-4 rounded-2xl transition-colors disabled:opacity-30">
                Giriş Yap →
              </button>
              <button onClick={() => navigate("/")}
                className="w-full text-stone-400 hover:text-stone-600 text-sm py-2 transition-colors">
                ← Geri Dön
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return <WaiterDashboard onLogout={() => { setIsLogged(false); navigate("/"); }} />;
}

/* ─── STATUS CONFIG ──────────────────────────────────────────── */
const STATUS: Record<string, { label: string; pill: string; dot: string }> = {
  bekliyor:        { label: "Bekliyor",     pill: "bg-amber-100 text-amber-700 border-amber-200",   dot: "bg-amber-500" },
  hazirlaniyor:    { label: "Hazırlanıyor", pill: "bg-blue-100  text-blue-700  border-blue-200",    dot: "bg-blue-500" },
  "teslim edildi": { label: "Teslim",       pill: "bg-green-100 text-green-700 border-green-200",   dot: "bg-green-500" },
  iptal:           { label: "İptal",        pill: "bg-red-100   text-red-600   border-red-200",     dot: "bg-red-500" },
};

/* ─── DASHBOARD ─────────────────────────────────────────────── */
function WaiterDashboard({ onLogout }: { onLogout: () => void }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"calls" | "orders">("calls");

  const { data: calls = [] } = useQuery({
    queryKey: ["waiter-calls"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/waiter-calls`); return r.ok ? r.json() : []; }
  });
  const { data: orders = [] } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/orders`); return r.ok ? r.json() : []; }
  });

  useInterval(() => {
    queryClient.invalidateQueries({ queryKey: ["waiter-calls"] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  }, 5000);

  const clearCall = useMutation({
    mutationFn: async (tableId: string) => fetch(`${API_BASE}/waiter-calls/${tableId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["waiter-calls"] })
  });
  const updateOrder = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      fetch(`${API_BASE}/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] })
  });

  const activeOrders = orders.filter((o: any) => o.status !== "teslim edildi" && o.status !== "iptal");
  const pendingCount = activeOrders.filter((o: any) => o.status === "bekliyor").length;
  const groupedOrders = activeOrders.reduce((acc: Record<string, any[]>, o: any) => {
    (acc[o.tableId] ??= []).push(o); return acc;
  }, {});

  return (
    <div className="min-h-[100dvh] bg-[#F4F6FA] flex flex-col">

      {/* ── Top bar ── */}
      <header className="bg-[#1B2A4A] px-6 py-0 flex items-center sticky top-0 z-20">
        {/* Logo */}
        <div className="flex items-center gap-3 py-4 pr-6 border-r border-white/10 mr-6">
          <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
            <ChefHat className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">Garson</p>
            <p className="text-white/40 text-[10px]">AL-RISALA</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 flex-1">
          {([
            { id: "calls",  label: "Çağrılar",       icon: Bell,            badge: calls.length,       urgent: calls.length > 0 },
            { id: "orders", label: "Siparişler",      icon: UtensilsCrossed, badge: activeOrders.length, urgent: pendingCount > 0 },
          ] as const).map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-5 py-5 text-sm font-semibold border-b-2 transition-colors",
                  isActive ? "border-white text-white" : "border-transparent text-white/40 hover:text-white/70"
                )}>
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.badge > 0 && (
                  <span className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                    tab.urgent ? "bg-[#C1440E] text-white" : "bg-white/10 text-white/60"
                  )}>{tab.badge}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3 ml-auto">
          <span className="flex items-center gap-1.5 text-white/30 text-xs">
            <Wifi className="w-3 h-3" />
            Canlı
          </span>
          <button onClick={onLogout}
            className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors py-4 pl-4 border-l border-white/10">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 p-6 max-w-6xl w-full mx-auto">
        <AnimatePresence mode="wait">
          {/* ══ CALLS TAB ══ */}
          {activeTab === "calls" && (
            <motion.div key="calls" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[#1B2A4A] font-bold text-lg">Garson Çağrıları</h2>
                {calls.length > 0 && (
                  <span className="text-sm text-stone-400">{calls.length} aktif çağrı</span>
                )}
              </div>

              {calls.length === 0 ? (
                <EmptyCard
                  icon={<Bell className="w-8 h-8 text-stone-300" />}
                  title="Bekleyen çağrı yok"
                  sub="Masa çağrıları buraya düşer"
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  <AnimatePresence>
                    {calls.map((call: any) => (
                      <motion.div key={call.tableId} layout
                        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
                        className="bg-white rounded-2xl border-2 border-amber-300 shadow-sm shadow-amber-100 p-5 flex flex-col gap-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-stone-400 text-[10px] font-semibold uppercase tracking-widest">Masa</p>
                            <p className="text-[#1B2A4A] font-black text-4xl leading-none mt-0.5">{call.tableId}</p>
                          </div>
                          <span className="flex items-center gap-1 bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-1 rounded-full border border-amber-200">
                            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                            Çağırıyor
                          </span>
                        </div>
                        <button onClick={() => clearCall.mutate(call.tableId)}
                          data-testid={`btn-clear-call-${call.tableId}`}
                          className="w-full flex items-center justify-center gap-2 bg-[#1B2A4A] hover:bg-[#243760] text-white font-bold py-2.5 rounded-xl text-sm transition-colors">
                          <CheckCircle className="w-4 h-4" />
                          Geldim
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}

          {/* ══ ORDERS TAB ══ */}
          {activeTab === "orders" && (
            <motion.div key="orders" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[#1B2A4A] font-bold text-lg">Aktif Siparişler</h2>
                <div className="flex gap-2">
                  {pendingCount > 0 && (
                    <span className="flex items-center gap-1.5 bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-full border border-amber-200">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                      {pendingCount} bekliyor
                    </span>
                  )}
                  <span className="text-stone-400 text-sm self-center">{activeOrders.length} sipariş</span>
                </div>
              </div>

              {Object.keys(groupedOrders).length === 0 ? (
                <EmptyCard
                  icon={<UtensilsCrossed className="w-8 h-8 text-stone-300" />}
                  title="Bekleyen sipariş yok"
                  sub="Masa siparişleri buraya düşer"
                />
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  <AnimatePresence>
                    {Object.entries(groupedOrders).map(([tableId, tableOrders]: [string, any[]]) => (
                      <motion.div key={tableId} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">

                        {/* Table header */}
                        <div className="bg-[#1B2A4A] px-5 py-3.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
                              <span className="text-white font-black text-sm">{tableId}</span>
                            </div>
                            <p className="text-white font-bold text-sm">Masa {tableId}</p>
                          </div>
                          <span className="text-white/40 text-xs">{tableOrders.length} sipariş</span>
                        </div>

                        {/* Orders */}
                        <div className="p-4 space-y-3">
                          {tableOrders.map((order: any) => {
                            const sc = STATUS[order.status] ?? STATUS.bekliyor;
                            return (
                              <div key={order.id} className="border border-stone-100 rounded-xl overflow-hidden">
                                {/* Order header */}
                                <div className="flex items-center justify-between px-4 py-2.5 bg-stone-50 border-b border-stone-100">
                                  <span className={cn("flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border", sc.pill)}>
                                    <span className={cn("w-1.5 h-1.5 rounded-full", sc.dot)} />
                                    {sc.label}
                                  </span>
                                  <span className="text-stone-400 text-[11px] font-mono">
                                    {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                </div>

                                {/* Items */}
                                <div className="px-4 py-3 space-y-1.5">
                                  {order.items.map((item: any, i: number) => (
                                    <div key={i} className="flex items-center gap-2 text-sm">
                                      <span className="w-5 h-5 bg-stone-100 rounded-md flex items-center justify-center text-[10px] font-bold text-stone-500 flex-shrink-0">
                                        {item.quantity}
                                      </span>
                                      <span className="text-stone-700 truncate">{item.menuItemName || `Ürün ${item.menuItemId}`}</span>
                                    </div>
                                  ))}
                                </div>

                                {/* Footer */}
                                <div className="px-4 py-2.5 border-t border-stone-100 flex items-center justify-between">
                                  <span className="text-[#C1440E] font-bold text-sm">{order.totalPrice} Br</span>
                                  <div className="flex gap-1.5">
                                    {order.status === "bekliyor" && (
                                      <button onClick={() => updateOrder.mutate({ id: order.id, status: "hazirlaniyor" })}
                                        className="bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                                        Hazırlanıyor
                                      </button>
                                    )}
                                    {order.status === "hazirlaniyor" && (
                                      <button onClick={() => updateOrder.mutate({ id: order.id, status: "teslim edildi" })}
                                        className="bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                                        ✓ Teslim
                                      </button>
                                    )}
                                    <button onClick={() => updateOrder.mutate({ id: order.id, status: "iptal" })}
                                      className="p-1.5 bg-red-50 hover:bg-red-100 border border-red-100 text-red-500 rounded-lg transition-colors flex-shrink-0"
                                      title="İptal et">
                                      <XCircle className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

/* ─── EMPTY CARD ─────────────────────────────────────────────── */
function EmptyCard({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-16 flex flex-col items-center text-center">
      <div className="mb-4">{icon}</div>
      <p className="text-stone-600 font-semibold">{title}</p>
      <p className="text-stone-400 text-sm mt-1">{sub}</p>
    </div>
  );
}
