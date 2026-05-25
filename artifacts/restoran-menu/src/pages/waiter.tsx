import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Clock, CheckCircle, ChefHat, XCircle, LogOut, UtensilsCrossed, AlertCircle } from "lucide-react";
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
    if (pin === "1234") {
      setIsLogged(true);
      setError("");
    } else {
      setError("Hatalı PIN. Tekrar deneyin.");
      setPin("");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  if (!isLogged) {
    return (
      <div className="min-h-[100dvh] bg-[#0a0a0a] flex items-center justify-center p-4">
        {/* Subtle glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative w-full max-w-sm"
        >
          <div className="bg-[#111111] border border-white/[0.06] rounded-3xl overflow-hidden shadow-2xl">
            {/* Top strip */}
            <div className="px-8 pt-8 pb-6 text-center border-b border-white/[0.06]">
              <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <ChefHat className="w-7 h-7 text-amber-400" />
              </div>
              <h1 className="text-xl font-bold text-white tracking-wide">Garson Paneli</h1>
              <p className="text-zinc-500 text-sm mt-1">PIN kodunuzu girin</p>
            </div>

            {/* Form */}
            <div className="px-8 py-7 space-y-4">
              <motion.input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="• • • •"
                animate={shake ? { x: [-6, 6, -5, 5, -3, 3, 0] } : {}}
                transition={{ duration: 0.4 }}
                className="w-full bg-[#0a0a0a] border border-white/10 focus:border-amber-500/60 text-center text-3xl tracking-[0.6em] text-white rounded-2xl py-5 outline-none transition-colors placeholder:text-zinc-700 placeholder:text-2xl placeholder:tracking-[0.5em]"
                autoFocus
              />

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={handleLogin as any}
                disabled={!pin}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-4 rounded-2xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Giriş Yap
              </button>

              <button
                onClick={() => navigate("/")}
                className="w-full text-zinc-600 hover:text-zinc-400 text-sm py-2 transition-colors"
              >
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

/* ─── DASHBOARD ─────────────────────────────────────────────── */
const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
  bekliyor:      { label: "Bekliyor",      color: "text-amber-400  bg-amber-400/10  border-amber-400/20",   dot: "bg-amber-400" },
  hazirlaniyor:  { label: "Hazırlanıyor",  color: "text-blue-400   bg-blue-400/10   border-blue-400/20",    dot: "bg-blue-400" },
  "teslim edildi": { label: "Teslim",      color: "text-green-400  bg-green-400/10  border-green-400/20",   dot: "bg-green-400" },
  iptal:         { label: "İptal",         color: "text-red-400    bg-red-400/10    border-red-400/20",     dot: "bg-red-400" },
};

function WaiterDashboard({ onLogout }: { onLogout: () => void }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"calls" | "orders">("calls");

  const { data: calls = [] } = useQuery({
    queryKey: ["waiter-calls"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/waiter-calls`);
      if (!res.ok) return [];
      return res.json() as Promise<any[]>;
    }
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/orders`);
      if (!res.ok) return [];
      return res.json() as Promise<any[]>;
    }
  });

  useInterval(() => {
    queryClient.invalidateQueries({ queryKey: ["waiter-calls"] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  }, 5000);

  const clearCall = useMutation({
    mutationFn: async (tableId: string) => {
      await fetch(`${API_BASE}/waiter-calls/${tableId}`, { method: "DELETE" });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["waiter-calls"] })
  });

  const updateOrder = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await fetch(`${API_BASE}/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] })
  });

  const activeOrders = orders.filter((o: any) => o.status !== "teslim edildi" && o.status !== "iptal");
  const groupedOrders = activeOrders.reduce((acc: Record<string, any[]>, order: any) => {
    if (!acc[order.tableId]) acc[order.tableId] = [];
    acc[order.tableId].push(order);
    return acc;
  }, {});

  const pendingCount = activeOrders.filter((o: any) => o.status === "bekliyor").length;

  return (
    <div className="min-h-[100dvh] bg-[#0a0a0a] text-white flex flex-col">
      {/* ── Top bar ── */}
      <header className="bg-[#111111] border-b border-white/[0.06] px-6 py-4 flex items-center gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-8 h-8 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center">
            <ChefHat className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm leading-none">Garson Paneli</h1>
            <p className="text-zinc-600 text-[11px] mt-0.5">Canlı takip — 5sn'de bir yenilenir</p>
          </div>
        </div>

        {/* Live indicators */}
        <div className="flex items-center gap-2">
          {calls.length > 0 && (
            <span className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
              {calls.length} çağrı
            </span>
          )}
          {pendingCount > 0 && (
            <span className="flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
              {pendingCount} bekliyor
            </span>
          )}
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 text-zinc-600 hover:text-zinc-300 text-sm transition-colors ml-2"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* ── Tab bar ── */}
      <div className="bg-[#111111] border-b border-white/[0.06] px-6 flex gap-1">
        {[
          { id: "calls",  label: "Garson Çağrıları", icon: Bell,             badge: calls.length },
          { id: "orders", label: "Aktif Siparişler",  icon: UtensilsCrossed,  badge: activeOrders.length },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-colors",
                isActive
                  ? "border-amber-500 text-white"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.badge > 0 && (
                <span className={cn(
                  "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                  isActive ? "bg-amber-500 text-black" : "bg-zinc-800 text-zinc-400"
                )}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Content ── */}
      <main className="flex-1 p-6 max-w-6xl w-full mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === "calls" ? (
            <motion.div key="calls" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {calls.length === 0 ? (
                <EmptyState icon={<Bell className="w-10 h-10" />} title="Bekleyen çağrı yok" sub="Masalardan çağrı geldiğinde burada görünür" />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <AnimatePresence>
                    {calls.map((call: any) => (
                      <motion.div
                        key={call.tableId}
                        layout
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.85, opacity: 0 }}
                        className="bg-[#111111] border border-amber-500/25 rounded-2xl p-5 flex flex-col gap-4"
                        style={{ boxShadow: "0 0 30px rgba(245,158,11,0.08)" }}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-zinc-500 text-[11px] uppercase tracking-widest font-semibold">Masa</p>
                            <p className="text-amber-400 font-bold text-3xl leading-none mt-1">{call.tableId}</p>
                          </div>
                          <span className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold px-2 py-1 rounded-full">
                            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                            Çağırıyor
                          </span>
                        </div>
                        <button
                          onClick={() => clearCall.mutate(call.tableId)}
                          data-testid={`btn-clear-call-${call.tableId}`}
                          className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-xl text-sm transition-colors"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Geldim
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="orders" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {Object.keys(groupedOrders).length === 0 ? (
                <EmptyState icon={<UtensilsCrossed className="w-10 h-10" />} title="Bekleyen sipariş yok" sub="Masalardan sipariş geldiğinde burada görünür" />
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  <AnimatePresence>
                    {Object.entries(groupedOrders).map(([tableId, tableOrders]: [string, any[]]) => (
                      <motion.div
                        key={tableId}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#111111] border border-white/[0.06] rounded-2xl overflow-hidden"
                      >
                        {/* Table header */}
                        <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center">
                              <span className="text-white font-bold text-sm">{tableId}</span>
                            </div>
                            <div>
                              <p className="text-white font-bold text-sm">Masa {tableId}</p>
                              <p className="text-zinc-600 text-[11px]">{tableOrders.length} sipariş</p>
                            </div>
                          </div>
                        </div>

                        {/* Orders */}
                        <div className="p-4 space-y-3">
                          {tableOrders.map((order: any) => {
                            const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.bekliyor;
                            return (
                              <div key={order.id} className="bg-[#0d0d0d] border border-white/[0.04] rounded-xl p-4">
                                {/* Status + time */}
                                <div className="flex items-center justify-between mb-3">
                                  <span className={cn("flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border", sc.color)}>
                                    <span className={cn("w-1.5 h-1.5 rounded-full", sc.dot)} />
                                    {sc.label}
                                  </span>
                                  <span className="text-zinc-600 text-[11px] font-mono">
                                    {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                </div>

                                {/* Items */}
                                <ul className="space-y-1.5 mb-4">
                                  {order.items.map((item: any, i: number) => (
                                    <li key={i} className="flex items-center gap-2 text-sm">
                                      <span className="w-5 h-5 bg-white/5 rounded-md flex items-center justify-center text-[10px] font-bold text-zinc-400 flex-shrink-0">
                                        {item.quantity}
                                      </span>
                                      <span className="text-zinc-300 truncate">{item.menuItemName || `Ürün ${item.menuItemId}`}</span>
                                    </li>
                                  ))}
                                </ul>

                                {/* Total */}
                                <div className="flex items-center justify-between pb-3 border-b border-white/[0.04] mb-3">
                                  <span className="text-zinc-600 text-xs">Toplam</span>
                                  <span className="text-white font-bold text-sm">{order.totalPrice} Br</span>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
                                  {order.status === "bekliyor" && (
                                    <button
                                      onClick={() => updateOrder.mutate({ id: order.id, status: "hazirlaniyor" })}
                                      className="flex-1 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 py-2 rounded-xl text-xs font-bold transition-colors"
                                    >
                                      Hazırlanıyor
                                    </button>
                                  )}
                                  {order.status === "hazirlaniyor" && (
                                    <button
                                      onClick={() => updateOrder.mutate({ id: order.id, status: "teslim edildi" })}
                                      className="flex-1 bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400 py-2 rounded-xl text-xs font-bold transition-colors"
                                    >
                                      ✓ Teslim Edildi
                                    </button>
                                  )}
                                  <button
                                    onClick={() => updateOrder.mutate({ id: order.id, status: "iptal" })}
                                    className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/[0.15] text-red-400 rounded-xl transition-colors flex-shrink-0"
                                    title="İptal et"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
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

/* ─── EMPTY STATE ────────────────────────────────────────────── */
function EmptyState({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 bg-white/[0.03] border border-white/[0.06] rounded-2xl flex items-center justify-center text-zinc-700 mb-5">
        {icon}
      </div>
      <p className="text-zinc-400 font-semibold">{title}</p>
      <p className="text-zinc-700 text-sm mt-1">{sub}</p>
    </div>
  );
}
