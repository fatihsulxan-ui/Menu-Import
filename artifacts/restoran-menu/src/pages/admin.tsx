import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LogOut, Settings, UtensilsCrossed, Table2, QrCode, Layers, Plus, Pencil, Trash2,
  Check, X, Download, Globe, LayoutDashboard, Bell, ShoppingBag,
  TrendingUp, Users, ChevronRight, Circle, ChefHat, Package, AlertCircle,
  Camera, Save, ChevronDown, Search, Eye, EyeOff
} from "lucide-react";
import { cn } from "@/lib/utils";
import { QRCodeCanvas } from "qrcode.react";

const API_BASE = "/api";

type Tab = "dashboard" | "menu" | "categories" | "tables" | "qr" | "settings";
type Lang = "tr" | "en" | "or" | "am";
interface LangMap { tr: string; en: string; or: string; am: string; }
interface MenuItem { id: string; name: LangMap; description: LangMap; price: number; category: string; image: string; hidden?: boolean; }
interface Category { id: string; name: LangMap; order: number; }
interface Table { id: string; number: number; location: string; status: string; activeOrderCount: number; }

function getToken() { try { return localStorage.getItem("admin_token") || ""; } catch { return ""; } }
function storeToken(t: string) { try { localStorage.setItem("admin_token", t); } catch {} }
function clearToken() { try { localStorage.removeItem("admin_token"); } catch {} }
function authFetch(url: string, options: RequestInit = {}) {
  return fetch(url, { ...options, headers: { ...options.headers, "Authorization": `Bearer ${getToken()}`, "Content-Type": "application/json" } });
}
async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${getToken()}` },
    body: form,
  });
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json() as { url: string };
  return data.url;
}

/* ═══════════════════════ LOGIN PAGE ═══════════════════════ */
export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [isLogged, setIsLogged] = useState(() => !!getToken());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [, navigate] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "admin", pin })
    });
    setLoading(false);
    if (res.ok) {
      const { token } = await res.json();
      storeToken(token);
      setIsLogged(true);
      setError("");
    } else {
      setError("Hatalı PIN. Lütfen tekrar deneyin.");
      setPin("");
    }
  };

  if (!isLogged) {
    return (
      <div className="min-h-[100dvh] bg-[#F8F5F0] flex items-center justify-center p-4">
        {/* Background pattern */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-[#C1440E]/5" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-[#1B2A4A]/5" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative w-full max-w-md"
        >
          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl shadow-stone-200/80 overflow-hidden">
            {/* Top brand strip */}
            <div className="bg-[#1B2A4A] px-10 py-8 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 11px)" }} />
              <div className="relative">
                <p className="text-[#D4AF37]/70 text-[10px] tracking-[0.4em] font-bold mb-1">مطعم</p>
                <h1 className="text-white text-2xl font-serif font-bold tracking-[0.12em]">AL-RISALA</h1>
                <p className="text-white/40 text-xs tracking-[0.25em] mt-1">الرسالة</p>
                <div className="flex items-center gap-3 justify-center mt-3">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#D4AF37]/40" />
                  <span className="text-[#D4AF37]/60 text-[9px]">✦</span>
                  <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#D4AF37]/40" />
                </div>
              </div>
            </div>

            {/* Login form */}
            <div className="px-10 py-8">
              <div className="mb-6 text-center">
                <h2 className="text-xl font-bold text-[#1B2A4A]">Yönetici Girişi</h2>
                <p className="text-stone-400 text-sm mt-1">PIN kodunuzu giriniz</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {/* PIN dots */}
                <div className="relative">
                  <input
                    type="password"
                    inputMode="numeric"
                    value={pin}
                    onChange={e => setPin(e.target.value)}
                    placeholder="• • • •"
                    className="w-full border-2 border-stone-200 focus:border-[#C1440E] bg-stone-50 text-center text-4xl tracking-[0.6em] text-[#1B2A4A] rounded-2xl py-5 outline-none transition-colors font-bold placeholder:text-stone-300 placeholder:tracking-[0.5em] placeholder:text-2xl"
                    autoFocus
                  />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl text-sm"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={loading || !pin}
                  className="w-full bg-[#C1440E] hover:bg-[#a83a0c] text-white font-semibold py-4 rounded-2xl transition-colors disabled:opacity-40 flex items-center justify-center gap-2 shadow-lg shadow-[#C1440E]/20"
                >
                  {loading ? <><Circle className="w-4 h-4 animate-spin" />Doğrulanıyor...</> : "Giriş Yap →"}
                </button>
              </form>

              {/* Features row */}
              <div className="flex justify-center gap-6 mt-8 pt-6 border-t border-stone-100">
                {[
                  { icon: <UtensilsCrossed className="w-3.5 h-3.5" />, label: "Menü" },
                  { icon: <Table2 className="w-3.5 h-3.5" />, label: "Masalar" },
                  { icon: <QrCode className="w-3.5 h-3.5" />, label: "QR Kod" },
                ].map((f, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5 text-stone-400">
                    <div className="w-8 h-8 bg-stone-100 rounded-xl flex items-center justify-center">{f.icon}</div>
                    <span className="text-[10px] font-medium">{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return <AdminDashboard onLogout={() => { clearToken(); setIsLogged(false); navigate("/"); }} />;
}

/* ═══════════════════════ SIDEBAR LAYOUT ═══════════════════════ */
function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard",  label: "Dashboard",       icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "menu",       label: "Menü Yönetimi",   icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: "categories", label: "Kategoriler",     icon: <Layers className="w-4 h-4" /> },
    { id: "tables",     label: "Masalar",         icon: <Table2 className="w-4 h-4" /> },
    { id: "qr",         label: "QR Kodlar",       icon: <QrCode className="w-4 h-4" /> },
    { id: "settings",   label: "Ayarlar",         icon: <Settings className="w-4 h-4" /> },
  ];

  const titles: Record<Tab, string> = {
    dashboard: "Dashboard",
    menu: "Menü Yönetimi",
    categories: "Kategoriler",
    tables: "Masa Yönetimi",
    qr: "QR Kodlar",
    settings: "Ayarlar",
  };

  return (
    <div className="min-h-[100dvh] bg-[#F4F6FA] flex">
      {/* Sidebar */}
      <aside className="w-56 bg-[#1B2A4A] flex flex-col flex-shrink-0 min-h-screen">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#C1440E] rounded-lg flex items-center justify-center flex-shrink-0">
              <UtensilsCrossed className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none tracking-wide">AL-RISALA</p>
              <p className="text-white/40 text-[10px] mt-0.5">Yönetici Paneli</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left",
                  isActive
                    ? "bg-white/10 text-white font-semibold"
                    : "text-white/50 hover:text-white/80 hover:bg-white/5 font-normal"
                )}
              >
                <span className={cn("flex-shrink-0 transition-colors", isActive ? "text-[#C1440E]" : "text-white/40")}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-5 border-t border-white/10 pt-3">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 hover:bg-white/5 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-100 px-8 py-4 flex items-center gap-4 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-[#1B2A4A] flex-1">{titles[activeTab]}</h1>
        </header>

        {/* Page */}
        <main className="flex-1 p-8 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
              {activeTab === "dashboard"  && <DashboardTab setActiveTab={setActiveTab} />}
              {activeTab === "menu"       && <MenuTab />}
              {activeTab === "categories" && <CategoriesTab />}
              {activeTab === "tables"     && <TablesTab />}
              {activeTab === "qr"         && <QrTab />}
              {activeTab === "settings"   && <SettingsTab />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

/* ═══════════════════════ DASHBOARD TAB ═══════════════════════ */
function DashboardTab({ setActiveTab }: { setActiveTab: (t: Tab) => void }) {
  const qc = useQueryClient();

  const { data: menu = [] }       = useQuery<MenuItem[]>({ queryKey: ["admin-menu"],       queryFn: async () => { const r = await fetch(`${API_BASE}/menu`);          return r.json(); } });
  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["admin-categories"], queryFn: async () => { const r = await fetch(`${API_BASE}/categories`);   return r.json(); } });
  const { data: tables = [] }     = useQuery<Table[]>({    queryKey: ["admin-tables"],      queryFn: async () => { const r = await authFetch(`${API_BASE}/tables`);    return r.json(); } });
  const { data: orders = [] }     = useQuery<any[]>({      queryKey: ["admin-orders"],      queryFn: async () => { const r = await authFetch(`${API_BASE}/orders`);    return r.json(); } });
  const { data: calls = [] }      = useQuery<any[]>({      queryKey: ["admin-calls"],       queryFn: async () => { const r = await authFetch(`${API_BASE}/waiter-calls`); return r.json(); } });

  const occupiedTables   = tables.filter(t => t.status === "occupied").length;
  const activeOrders     = orders.filter((o: any) => o.status !== "teslim edildi" && o.status !== "iptal").length;
  const pendingOrders    = orders.filter((o: any) => o.status === "bekliyor").length;

  const stats = [
    { label: "Toplam Menü Ürünü", value: menu.length,       icon: <Package className="w-5 h-5" />,    color: "bg-violet-50 text-violet-600",   tab: "menu" as Tab },
    { label: "Aktif Siparişler",  value: activeOrders,       icon: <ShoppingBag className="w-5 h-5" />, color: "bg-amber-50 text-amber-600",     tab: null },
    { label: "Dolu Masalar",      value: `${occupiedTables}/${tables.length}`, icon: <Table2 className="w-5 h-5" />, color: "bg-blue-50 text-blue-600", tab: "tables" as Tab },
    { label: "Garson Çağrıları",  value: calls.length,       icon: <Bell className="w-5 h-5" />,       color: calls.length > 0 ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-400", tab: null },
  ];

  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);
  const statusStyle: Record<string, string> = {
    "bekliyor":     "bg-amber-100 text-amber-700",
    "hazirlaniyor": "bg-blue-100 text-blue-700",
    "teslim edildi":"bg-green-100 text-green-700",
    "iptal":        "bg-red-100 text-red-500",
  };

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            onClick={() => s.tab && setActiveTab(s.tab)}
            className={cn("bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col gap-3", s.tab && "cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all")}
          >
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", s.color)}>
              {s.icon}
            </div>
            <div>
              <p className="text-2xl font-bold text-[#1B2A4A]">{s.value}</p>
              <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-[#1B2A4A]">Son Siparişler</h3>
            {pendingOrders > 0 && (
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded-full">{pendingOrders} bekliyor</span>
            )}
          </div>
          {recentOrders.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <ShoppingBag className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">Henüz sipariş yok</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {recentOrders.map((order: any) => (
                <div key={order.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm text-slate-600">
                    {order.tableId}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1B2A4A] truncate">Masa {order.tableId}</p>
                    <p className="text-xs text-slate-400">{order.items?.length} ürün • {order.totalPrice} ETB</p>
                  </div>
                  <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0", statusStyle[order.status] || "bg-slate-100 text-slate-500")}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Waiter calls + quick actions */}
        <div className="space-y-5">
          {/* Active calls */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-50 flex items-center gap-2">
              <Bell className={cn("w-4 h-4", calls.length > 0 ? "text-red-500" : "text-slate-300")} />
              <h3 className="font-bold text-[#1B2A4A] text-sm">Garson Çağrıları</h3>
              {calls.length > 0 && <span className="ml-auto bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">{calls.length}</span>}
            </div>
            {calls.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-slate-300 text-sm">Bekleyen çağrı yok</p>
              </div>
            ) : (
              <div className="p-3 space-y-2">
                {calls.map((c: any) => (
                  <div key={c.tableId} className="flex items-center gap-3 bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="font-semibold text-red-700 text-sm flex-1">Masa {c.tableId}</span>
                    <span className="text-xs text-red-400">Çağırıyor</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 space-y-2">
            <h3 className="font-bold text-[#1B2A4A] text-sm mb-3">Hızlı İşlemler</h3>
            {[
              { label: "Menüye Ürün Ekle",  tab: "menu" as Tab,       icon: <UtensilsCrossed className="w-4 h-4" /> },
              { label: "Masa Ekle",          tab: "tables" as Tab,     icon: <Table2 className="w-4 h-4" /> },
              { label: "QR Kodları Görüntüle",tab:"qr" as Tab,         icon: <QrCode className="w-4 h-4" /> },
            ].map((a, i) => (
              <button key={i} onClick={() => setActiveTab(a.tab)} className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-[#1B2A4A] hover:text-white rounded-xl text-sm font-medium text-slate-600 transition-colors group">
                <span className="text-[#1B2A4A] group-hover:text-white transition-colors">{a.icon}</span>
                {a.label}
                <ChevronRight className="w-4 h-4 ml-auto opacity-30 group-hover:opacity-70" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ MENU TAB ═══════════════════════ */
function MenuTab() {
  const queryClient = useQueryClient();
  const [editItem, setEditItem]     = useState<MenuItem | null>(null);
  const [showForm, setShowForm]     = useState(false);
  const [filterCat, setFilterCat]   = useState("all");
  const [search, setSearch]         = useState("");
  const [showHidden, setShowHidden] = useState(true);

  const { data: menu = [] } = useQuery<MenuItem[]>({
    queryKey: ["admin-menu"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/menu?showHidden=1`); return r.json(); }
  });
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["admin-categories"],
    queryFn: async () => { const r = await fetch(`${API_BASE}/categories`); return r.json(); }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await authFetch(`${API_BASE}/menu/${id}`, { method: "DELETE" }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-menu"] })
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const isEdit = !!data.id && menu.some(m => m.id === data.id);
      await authFetch(isEdit ? `${API_BASE}/menu/${data.id}` : `${API_BASE}/menu`, {
        method: isEdit ? "PUT" : "POST", body: JSON.stringify(data)
      });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-menu"] }); setShowForm(false); setEditItem(null); }
  });

  const toggleHiddenMutation = useMutation({
    mutationFn: async ({ id, hidden }: { id: string; hidden: boolean }) => {
      await authFetch(`${API_BASE}/menu/${id}`, { method: "PATCH", body: JSON.stringify({ hidden }) });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-menu"] })
  });

  const q = search.trim().toLowerCase();
  const filtered = menu.filter(item => {
    if (!showHidden && item.hidden) return false;
    if (filterCat !== "all" && item.category !== filterCat) return false;
    if (q && !item.name?.tr?.toLowerCase().includes(q) && !item.name?.en?.toLowerCase().includes(q)) return false;
    return true;
  });

  const hiddenCount = menu.filter(m => m.hidden).length;

  return (
    <div className="max-w-5xl space-y-4">
      {/* ── Title row ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-bold text-[#1B2A4A] text-lg">
          Menü Yönetimi
          <span className="text-stone-400 font-normal text-base ml-2">({menu.length} ürün)</span>
          {hiddenCount > 0 && (
            <span className="ml-2 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
              {hiddenCount} gizli
            </span>
          )}
        </h2>
        <button
          onClick={() => { setEditItem(null); setShowForm(true); }}
          className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm shadow-[#C1440E]/20"
        >
          <Plus className="w-4 h-4" /> Yeni Ekle
        </button>
      </div>

      {/* ── Search + filters row ── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search bar */}
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Ürün ara…"
            className="w-full bg-white border border-stone-200 focus:border-[#C1440E] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1B2A4A] outline-none transition-colors"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category filter */}
        <div className="relative">
          <select
            value={filterCat}
            onChange={e => setFilterCat(e.target.value)}
            className="appearance-none bg-white border border-stone-200 rounded-xl pl-4 pr-9 py-2.5 text-sm text-[#1B2A4A] outline-none focus:border-[#C1440E] transition-colors cursor-pointer"
          >
            <option value="all">Tüm Kategoriler</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name?.tr}</option>)}
          </select>
          <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Show/hide hidden toggle */}
        <button
          onClick={() => setShowHidden(v => !v)}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium border transition-colors",
            showHidden
              ? "bg-white border-stone-200 text-stone-500 hover:border-stone-300"
              : "bg-amber-50 border-amber-200 text-amber-700"
          )}
        >
          {showHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          {showHidden ? "Gizliler dahil" : "Gizliler gizlendi"}
        </button>
      </div>

      {/* ── Result count ── */}
      {(q || filterCat !== "all") && (
        <p className="text-sm text-stone-400">
          <span className="font-semibold text-[#1B2A4A]">{filtered.length}</span> sonuç bulundu
        </p>
      )}

      {/* ── Modal form ── */}
      {showForm && (
        <MenuItemForm
          categories={categories}
          initialData={editItem}
          onSave={d => saveMutation.mutate(d)}
          onCancel={() => { setShowForm(false); setEditItem(null); }}
          isSaving={saveMutation.isPending}
        />
      )}

      {/* ── Grid ── */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-100 rounded-2xl p-16 text-center">
          <Search className="w-10 h-10 text-stone-200 mx-auto mb-3" />
          <p className="text-stone-500 font-semibold">Sonuç bulunamadı</p>
          <p className="text-stone-400 text-sm mt-1">"{search}" için eşleşme yok</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map(item => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: item.hidden ? 0.55 : 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition-shadow group",
                  item.hidden ? "border-stone-200 border-dashed" : "border-stone-100"
                )}
              >
                {/* Image area */}
                <div className="aspect-[4/3] overflow-hidden relative bg-stone-100">
                  {item.image
                    ? <img src={item.image} alt={item.name?.tr} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    : <div className="w-full h-full flex items-center justify-center"><Camera className="w-8 h-8 text-stone-300" /></div>
                  }
                  {/* Hidden overlay badge */}
                  {item.hidden && (
                    <div className="absolute inset-0 bg-white/40 flex items-center justify-center">
                      <span className="bg-stone-800/80 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                        <EyeOff className="w-3 h-3" /> Gizli
                      </span>
                    </div>
                  )}
                  {/* Action buttons */}
                  <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => toggleHiddenMutation.mutate({ id: item.id, hidden: !item.hidden })}
                      title={item.hidden ? "Göster" : "Gizle"}
                      className={cn(
                        "p-2 rounded-xl shadow-sm transition-colors",
                        item.hidden
                          ? "bg-green-500 hover:bg-green-600 text-white"
                          : "bg-white/90 hover:bg-white text-stone-600"
                      )}
                    >
                      {item.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => { setEditItem(item); setShowForm(true); }} className="p-2 bg-white/90 hover:bg-white rounded-xl text-slate-600 shadow-sm transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => { if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) deleteMutation.mutate(item.id); }} className="p-2 bg-red-500 hover:bg-red-600 rounded-xl text-white shadow-sm transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Card body */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-[#1B2A4A] truncate flex-1">{item.name?.tr}</h3>
                    {item.hidden && (
                      <span className="text-[10px] font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full flex-shrink-0">GİZLİ</span>
                    )}
                  </div>
                  <p className="text-stone-400 text-xs truncate mt-0.5">{item.description?.tr}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-[#C1440E]">{item.price} Br</span>
                    <span className="text-xs text-stone-400 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-100 capitalize">{item.category}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

const LANGS: { code: Lang; flag: string; label: string; placeholder: { name: string; desc: string } }[] = [
  { code: "tr", flag: "🇹🇷", label: "Türkçe",      placeholder: { name: "Ürün adı",        desc: "Kısa açıklama" } },
  { code: "en", flag: "🇬🇧", label: "English",      placeholder: { name: "Product name",    desc: "Short description" } },
  { code: "or", flag: "🇪🇹", label: "Afaan Oromoo", placeholder: { name: "Maqaa oomishaa",  desc: "Ibsa gabaabaa" } },
  { code: "am", flag: "🇪🇹", label: "አማርኛ",        placeholder: { name: "የምርት ስም",        desc: "አጭር መግለጫ" } },
];

function MenuItemForm({ categories, initialData, onSave, onCancel, isSaving }: {
  categories: Category[]; initialData: MenuItem | null;
  onSave: (d: any) => void; onCancel: () => void; isSaving: boolean;
}) {
  const [activeLang, setActiveLang] = useState<Lang>("tr");
  const [price, setPrice] = useState(initialData?.price?.toString() || "");
  const [category, setCat]= useState(initialData?.category || categories[0]?.id || "");
  const [image, setImage] = useState(initialData?.image || "");
  const [nameMap, setName]= useState<LangMap>(initialData?.name || { tr: "", en: "", or: "", am: "" });
  const [descMap, setDesc]= useState<LangMap>(initialData?.description || { tr: "", en: "", or: "", am: "" });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const activeMeta = LANGS.find(l => l.code === activeLang)!;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImage(url);
    } catch {
      setUploadError("Yükleme başarısız. Tekrar deneyin.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleSave() {
    const id = initialData?.id || nameMap.tr.toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 48) || `item-${Date.now()}`;
    onSave({ id, name: nameMap, description: descMap, price: Number(price), category, image });
  }

  return (
    /* Overlay */
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <h3 className="font-bold text-[#1B2A4A] text-base">
            {initialData ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
          </h3>
          <button onClick={onCancel} className="p-1.5 hover:bg-stone-100 rounded-xl text-stone-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-column body */}
        <div className="p-6 grid grid-cols-2 gap-6">
          {/* ── Left column: Photo + Price + Category ── */}
          <div className="space-y-4">
            {/* Photo */}
            <div>
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Fotoğraf</p>
              {/* Hidden real file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              {/* Preview + upload button */}
              <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                className={cn(
                  "relative w-full h-36 rounded-2xl border-2 border-dashed overflow-hidden cursor-pointer transition-colors group",
                  image ? "border-stone-200" : "border-stone-200 hover:border-[#C1440E]/50"
                )}
              >
                {image ? (
                  <>
                    <img src={image} alt="" className="w-full h-full object-cover group-hover:opacity-80 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                      <span className="text-white text-xs font-semibold bg-black/50 px-3 py-1.5 rounded-full">Değiştir</span>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-stone-300">
                    {uploading
                      ? <div className="w-6 h-6 border-2 border-[#C1440E]/40 border-t-[#C1440E] rounded-full animate-spin" />
                      : <Camera className="w-8 h-8" />
                    }
                    <span className="text-xs font-medium text-stone-400">
                      {uploading ? "Yükleniyor…" : "Fotoğraf seç"}
                    </span>
                  </div>
                )}
                {uploading && image && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                    <div className="w-6 h-6 border-2 border-[#C1440E]/40 border-t-[#C1440E] rounded-full animate-spin" />
                  </div>
                )}
              </div>
              {uploadError && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />{uploadError}
                </p>
              )}
              {/* Also allow manual URL */}
              <input
                value={image}
                onChange={e => setImage(e.target.value)}
                className="form-input text-xs mt-2"
                placeholder="veya URL yapıştır: /images/yemek.png"
              />
            </div>

            {/* Price */}
            <FormField label="Fiyat (Br)">
              <input
                type="number"
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="form-input"
                placeholder="0"
                min="0"
              />
            </FormField>

            {/* Category */}
            <FormField label="Kategori">
              <div className="relative">
                <select value={category} onChange={e => setCat(e.target.value)} className="form-input appearance-none pr-9">
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name?.tr}</option>)}
                </select>
                <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </FormField>
          </div>

          {/* ── Right column: Language tabs + Name + Description ── */}
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-3">İsim ve Açıklama</p>
              {/* Compact language pills */}
              <div className="flex gap-1.5 flex-wrap">
                {LANGS.map(l => {
                  const filled = !!(nameMap[l.code] && descMap[l.code]);
                  return (
                    <button
                      key={l.code}
                      onClick={() => setActiveLang(l.code)}
                      className={cn(
                        "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors",
                        activeLang === l.code
                          ? "bg-[#C1440E] text-white"
                          : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                      )}
                    >
                      <span>{l.flag}</span>
                      <span>{l.code.toUpperCase()}</span>
                      {filled && activeLang !== l.code && (
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 ml-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name */}
            <FormField label="ÜRÜN ADI" hint="*">
              <input
                value={nameMap[activeLang]}
                onChange={e => setName({ ...nameMap, [activeLang]: e.target.value })}
                className="form-input"
                placeholder={activeLang === "tr" ? "Zorunlu alan..." : activeMeta.placeholder.name}
              />
            </FormField>

            {/* Description */}
            <FormField label="AÇIKLAMA">
              <textarea
                value={descMap[activeLang]}
                onChange={e => setDesc({ ...descMap, [activeLang]: e.target.value })}
                className="form-input resize-none"
                rows={4}
                placeholder="Kısa açıklama..."
              />
            </FormField>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-100 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 text-stone-500 hover:bg-stone-100 rounded-xl text-sm transition-colors font-medium"
          >
            İptal
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !nameMap.tr || !price}
            className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-6 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-40 transition-colors shadow-sm shadow-[#C1440E]/20"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function FormField({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline gap-1.5">
        <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide">{label}</label>
        {hint && <span className="text-[#C1440E] text-xs font-bold">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════ CATEGORIES TAB ═══════════════════════ */
function CategoriesTab() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editCat, setEditCat]   = useState<Category | null>(null);
  const [form, setForm]         = useState({ id: "", tr: "", en: "", or: "", am: "" });

  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["admin-categories"], queryFn: async () => { const r = await fetch(`${API_BASE}/categories`); return r.json(); } });
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const isEdit = !!editCat;
      await authFetch(isEdit ? `${API_BASE}/categories/${editCat!.id}` : `${API_BASE}/categories`, { method: isEdit ? "PUT" : "POST", body: JSON.stringify(data) });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-categories"] }); setShowForm(false); setEditCat(null); }
  });
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await authFetch(`${API_BASE}/categories/${id}`, { method: "DELETE" }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-categories"] })
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-sm">{categories.length} kategori</p>
        <button onClick={() => { setEditCat(null); setForm({ id: "", tr: "", en: "", or: "", am: "" }); setShowForm(true); }} className="flex items-center gap-2 bg-[#1B2A4A] text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#243760] transition-colors">
          <Plus className="w-4 h-4" /> Kategori Ekle
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-[#1B2A4A] text-base">{editCat ? "Kategori Düzenle" : "Yeni Kategori Ekle"}</h3>
            <button onClick={() => { setShowForm(false); setEditCat(null); }} className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 transition-colors"><X className="w-5 h-5" /></button>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold text-stone-400 mb-3">Kategori adını 4 dilde girin</p>
              <div className="space-y-2">
                {LANGS.map(l => {
                  const key = l.code as "tr"|"en"|"or"|"am";
                  const filled = !!form[key];
                  return (
                    <div key={l.code} className="flex items-center gap-3 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3">
                      <span className="text-lg flex-shrink-0">{l.flag}</span>
                      <span className="text-xs font-semibold text-[#1B2A4A] w-24 flex-shrink-0">{l.label}</span>
                      <input
                        value={form[key]}
                        onChange={e => setForm({ ...form, [key]: e.target.value })}
                        className="flex-1 bg-white border border-stone-200 focus:border-[#C1440E] rounded-lg px-3 py-2 text-sm text-[#1B2A4A] outline-none transition-colors"
                        placeholder={l.code === "tr" ? "Başlangıçlar" : l.code === "en" ? "Starters" : l.code === "or" ? "Calqabee" : "ቀዳሚ ምግቦች"}
                      />
                      {filled && <span className="text-green-500 text-sm flex-shrink-0">✓</span>}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => {
                  const id = editCat?.id || form.tr
                    .toLowerCase()
                    .replace(/\s+/g, "-")
                    .replace(/[^a-z0-9-]/g, "")
                    .slice(0, 48) || `cat-${Date.now()}`;
                  saveMutation.mutate({ id, name: { tr: form.tr, en: form.en, or: form.or, am: form.am }, order: editCat?.order || categories.length + 1 });
                }}
                disabled={saveMutation.isPending || !form.tr}
                className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-6 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-40 transition-colors shadow-sm shadow-[#C1440E]/20"
              >
                <Check className="w-4 h-4" />{saveMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
              </button>
              <button onClick={() => { setShowForm(false); setEditCat(null); }} className="px-5 py-2.5 text-stone-400 hover:bg-stone-100 rounded-xl text-sm transition-colors">Vazgeç</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {categories.map((cat, i) => (
          <div key={cat.id} className={cn("flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors group", i !== 0 && "border-t border-slate-50")}>
            <div className="flex-1 grid grid-cols-4 gap-3 text-sm min-w-0">
              <span className="font-semibold text-[#1B2A4A] truncate">{cat.name?.tr}</span>
              <span className="text-slate-400 truncate">{cat.name?.en}</span>
              <span className="text-slate-400 text-xs truncate">{cat.name?.or}</span>
              <span className="text-slate-400 text-xs truncate">{cat.name?.am}</span>
            </div>
            <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <button onClick={() => { setEditCat(cat); setForm({ id: cat.id, tr: cat.name.tr, en: cat.name.en, or: cat.name.or, am: cat.name.am }); setShowForm(true); }} className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => { if (confirm(`"${cat.name?.tr}" silinsin mi?`)) deleteMutation.mutate(cat.id); }} className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════ TABLES TAB ═══════════════════════ */
function TablesTab() {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [newLoc, setNewLoc]   = useState("");

  const { data: tables = [] } = useQuery<Table[]>({ queryKey: ["admin-tables"], queryFn: async () => { const r = await authFetch(`${API_BASE}/tables`); return r.json(); } });
  const addMutation = useMutation({
    mutationFn: async () => { await authFetch(`${API_BASE}/tables`, { method: "POST", body: JSON.stringify({ name: `Masa ${(tables.length || 0) + 1}`, location: newLoc || "İç Salon" }) }); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-tables"] }); setShowAdd(false); setNewLoc(""); }
  });
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await authFetch(`${API_BASE}/tables/${id}`, { method: "DELETE" }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-tables"] })
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-sm">{tables.length} masa</p>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-[#1B2A4A] text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#243760] transition-colors">
          <Plus className="w-4 h-4" /> Masa Ekle
        </button>
      </div>

      {showAdd && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm flex items-end gap-3">
          <div className="flex-1">
            <FormField label="Konum">
              <input value={newLoc} onChange={e => setNewLoc(e.target.value)} className="form-input" placeholder="İç Salon, Bahçe..." />
            </FormField>
          </div>
          <button onClick={() => addMutation.mutate()} className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-4 py-2.5 rounded-xl font-semibold text-sm mb-0.5 transition-colors"><Check className="w-4 h-4" />Ekle</button>
          <button onClick={() => setShowAdd(false)} className="p-2.5 mb-0.5 hover:bg-stone-100 rounded-xl text-stone-400"><X className="w-5 h-5" /></button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {tables.map(table => (
          <div key={table.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-[#1B2A4A] rounded-xl flex items-center justify-center text-white font-bold text-lg">{table.number}</div>
              <button onClick={() => { if (confirm(`Masa ${table.number} silinsin mi?`)) deleteMutation.mutate(table.id); }} className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <p className="font-bold text-[#1B2A4A]">Masa {table.number}</p>
            <p className="text-slate-400 text-xs mt-0.5">{table.location}</p>
            <div className={cn("mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold", table.status === "occupied" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700")}>
              <span className={cn("w-1.5 h-1.5 rounded-full", table.status === "occupied" ? "bg-amber-500 animate-pulse" : "bg-green-500")} />
              {table.status === "occupied" ? `${table.activeOrderCount} aktif sipariş` : "Boş"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════ QR TAB ═══════════════════════ */
function QrTab() {
  const { data: qrCodes = [] } = useQuery<{ tableId: string; tableNumber: number; url: string }[]>({
    queryKey: ["qr-codes"],
    queryFn: async () => { const r = await authFetch(`${API_BASE}/qr`); return r.json(); }
  });

  const downloadQr = (tableId: string, tableNumber: number) => {
    const canvas = document.getElementById(`qr-canvas-${tableId}`) as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `masa-${tableNumber}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="max-w-5xl space-y-6">
      <p className="text-slate-400 text-sm">Her QR kod, müşteriyi masanın menü sayfasına yönlendirir.</p>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {qrCodes.map(qr => (
          <div key={qr.tableId} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col items-center gap-4">
            <p className="font-bold text-[#1B2A4A]">Masa {qr.tableNumber}</p>
            <div className="bg-white p-3 rounded-2xl border-2 border-slate-100">
              <QRCodeCanvas id={`qr-canvas-${qr.tableId}`} value={qr.url} size={140} level="H" marginSize={0} />
            </div>
            <div className="flex gap-2 w-full">
              <button onClick={() => downloadQr(qr.tableId, qr.tableNumber)} className="flex-1 flex items-center justify-center gap-1.5 bg-[#1B2A4A] text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-[#243760] transition-colors">
                <Download className="w-3.5 h-3.5" />İndir
              </button>
              <a href={qr.url} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-xl text-xs font-semibold transition-colors">
                <Globe className="w-3.5 h-3.5" />Aç
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════ SETTINGS TAB ═══════════════════════ */
function SettingsTab() {
  const queryClient = useQueryClient();
  const { data: settings } = useQuery<{ logo: string | null; restaurantName: string }>({
    queryKey: ["admin-settings"],
    queryFn: async () => { const r = await authFetch(`${API_BASE}/settings`); return r.json(); }
  });
  const [logoUrl, setLogoUrl] = useState("");
  const [name, setName]       = useState("AL-RISALA");

  useEffect(() => { if (settings) { setLogoUrl(settings.logo || ""); setName(settings.restaurantName || "AL-RISALA"); } }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => { await authFetch(`${API_BASE}/settings`, { method: "PUT", body: JSON.stringify({ logo: logoUrl || null, restaurantName: name }) }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-settings"] })
  });

  return (
    <div className="max-w-lg space-y-6">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-5">
        <FormField label="Restoran Adı">
          <input value={name} onChange={e => setName(e.target.value)} className="form-input" />
        </FormField>
        <FormField label="Logo URL" hint="https://... veya /logo.png">
          <input value={logoUrl} onChange={e => setLogoUrl(e.target.value)} className="form-input" placeholder="https://..." />
        </FormField>
        {logoUrl && (
          <div className="flex justify-center p-6 bg-stone-50 rounded-xl border border-stone-100">
            <img src={logoUrl} alt="Önizleme" className="h-20 object-contain" />
          </div>
        )}
        <button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="flex items-center gap-2 bg-[#C1440E] hover:bg-[#a83a0c] text-white px-6 py-3 rounded-xl font-semibold text-sm transition-colors disabled:opacity-40 shadow-sm shadow-[#C1440E]/20">
          <Check className="w-4 h-4" />{saveMutation.isPending ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
        </button>
        {saveMutation.isSuccess && <p className="text-green-600 text-sm font-medium">✓ Başarıyla kaydedildi</p>}
      </div>
    </div>
  );
}
