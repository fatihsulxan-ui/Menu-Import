import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LogOut, Settings, UtensilsCrossed, Table2, QrCode, Layers, Plus, Pencil, Trash2,
  Check, X, Download, Globe, LayoutDashboard, Bell, ShoppingBag,
  TrendingUp, Users, ChevronRight, Circle, ChefHat, Package, AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { QRCodeCanvas } from "qrcode.react";

const API_BASE = "/api";

type Tab = "dashboard" | "menu" | "categories" | "tables" | "qr" | "settings";
type Lang = "tr" | "en" | "or" | "am";
interface LangMap { tr: string; en: string; or: string; am: string; }
interface MenuItem { id: string; name: LangMap; description: LangMap; price: number; category: string; image: string; }
interface Category { id: string; name: LangMap; order: number; }
interface Table { id: string; number: number; location: string; status: string; activeOrderCount: number; }

function getToken() { try { return localStorage.getItem("admin_token") || ""; } catch { return ""; } }
function storeToken(t: string) { try { localStorage.setItem("admin_token", t); } catch {} }
function clearToken() { try { localStorage.removeItem("admin_token"); } catch {} }
function authFetch(url: string, options: RequestInit = {}) {
  return fetch(url, { ...options, headers: { ...options.headers, "Authorization": `Bearer ${getToken()}`, "Content-Type": "application/json" } });
}

/* ═══════════════════════ LOGIN PAGE ═══════════════════════ */
export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [isLogged, setIsLogged] = useState(() => !!getToken());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      <div className="min-h-[100dvh] flex">
        {/* Left decorative panel */}
        <div className="hidden md:flex flex-col justify-between w-[420px] bg-[#1B2A4A] p-12 text-white">
          <div>
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-10">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold leading-tight mb-4">AL-RISALA<br />Yönetim Paneli</h1>
            <p className="text-white/50 text-sm leading-relaxed">Menü, masa, sipariş ve QR kod yönetimini tek ekrandan yapın.</p>
          </div>
          <div className="space-y-3">
            {[
              { icon: <UtensilsCrossed className="w-4 h-4" />, label: "Menü yönetimi" },
              { icon: <Table2 className="w-4 h-4" />, label: "Masa & sipariş takibi" },
              { icon: <QrCode className="w-4 h-4" />, label: "QR kod oluşturma" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-white/60 text-sm">
                <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">{f.icon}</div>
                {f.label}
              </div>
            ))}
          </div>
        </div>

        {/* Right login panel */}
        <div className="flex-1 bg-[#F4F6FA] flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-xl p-10 w-full max-w-sm">
            <div className="mb-8">
              <div className="w-12 h-12 bg-[#1B2A4A] rounded-2xl flex items-center justify-center mb-6">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-[#1B2A4A] mb-1">Yönetici Girişi</h2>
              <p className="text-slate-400 text-sm">Admin PIN'inizi giriniz</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="••••"
                className="w-full border-2 border-slate-100 focus:border-[#1B2A4A] bg-slate-50 text-center text-3xl tracking-[0.5em] text-[#1B2A4A] rounded-2xl py-5 outline-none transition-colors font-bold"
                autoFocus
              />
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-red-500 bg-red-50 px-4 py-3 rounded-xl text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                  </motion.div>
                )}
              </AnimatePresence>
              <button type="submit" disabled={loading || !pin} className="w-full bg-[#1B2A4A] hover:bg-[#243760] text-white font-semibold py-4 rounded-2xl transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                {loading ? <><Circle className="w-4 h-4 animate-spin" />Doğrulanıyor...</> : "Giriş Yap"}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    );
  }

  return <AdminDashboard onLogout={() => { clearToken(); setIsLogged(false); }} />;
}

/* ═══════════════════════ SIDEBAR LAYOUT ═══════════════════════ */
function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard",  label: "Dashboard",    icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "menu",       label: "Menü",          icon: <UtensilsCrossed className="w-5 h-5" /> },
    { id: "categories", label: "Kategoriler",   icon: <Layers className="w-5 h-5" /> },
    { id: "tables",     label: "Masalar",       icon: <Table2 className="w-5 h-5" /> },
    { id: "qr",         label: "QR Kodlar",     icon: <QrCode className="w-5 h-5" /> },
    { id: "settings",   label: "Ayarlar",       icon: <Settings className="w-5 h-5" /> },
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
      <aside className="w-64 bg-[#1B2A4A] flex flex-col flex-shrink-0 min-h-screen">
        {/* Logo */}
        <div className="px-6 py-7 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">AL-RISALA</p>
              <p className="text-white/40 text-xs mt-0.5">Yönetim Paneli</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left",
                activeTab === item.id
                  ? "bg-white text-[#1B2A4A] shadow-md"
                  : "text-white/50 hover:text-white hover:bg-white/10"
              )}
            >
              {item.icon}
              {item.label}
              {activeTab === item.id && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-6">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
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
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data: menu = [] }       = useQuery<MenuItem[]>({ queryKey: ["admin-menu"],       queryFn: async () => { const r = await fetch(`${API_BASE}/menu`);        return r.json(); } });
  const { data: categories = [] } = useQuery<Category[]>({ queryKey: ["admin-categories"], queryFn: async () => { const r = await fetch(`${API_BASE}/categories`); return r.json(); } });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await authFetch(`${API_BASE}/menu/${id}`, { method: "DELETE" }); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-menu"] })
  });
  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const isEdit = !!data.id && menu.some(m => m.id === data.id);
      await authFetch(isEdit ? `${API_BASE}/menu/${data.id}` : `${API_BASE}/menu`, { method: isEdit ? "PUT" : "POST", body: JSON.stringify(data) });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-menu"] }); setShowForm(false); setEditItem(null); }
  });

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-sm">{menu.length} ürün listeleniyor</p>
        <button onClick={() => { setEditItem(null); setShowForm(true); }} className="flex items-center gap-2 bg-[#1B2A4A] text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#243760] transition-colors">
          <Plus className="w-4 h-4" /> Ürün Ekle
        </button>
      </div>

      {showForm && (
        <MenuItemForm categories={categories} initialData={editItem} onSave={d => saveMutation.mutate(d)} onCancel={() => { setShowForm(false); setEditItem(null); }} isSaving={saveMutation.isPending} />
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {menu.map(item => (
          <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
            <div className="aspect-[4/3] overflow-hidden relative bg-slate-100">
              <img src={item.image} alt={item.name?.tr} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setEditItem(item); setShowForm(true); }} className="p-2 bg-white/90 hover:bg-white rounded-xl text-slate-600 shadow-sm transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                <button onClick={() => { if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) deleteMutation.mutate(item.id); }} className="p-2 bg-red-500 hover:bg-red-600 rounded-xl text-white shadow-sm transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-[#1B2A4A] truncate">{item.name?.tr}</h3>
              <p className="text-slate-400 text-xs truncate mt-0.5">{item.description?.tr}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="font-bold text-[#1B2A4A]">{item.price} ETB</span>
                <span className="text-xs text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100 capitalize">{item.category}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const LANG_META = {
  tr: { flag: "🇹🇷", label: "Türkçe",      tab: "bg-blue-600 text-white",        faint: "bg-blue-50 border-blue-200 text-blue-800",  badge: "bg-blue-100 text-blue-700",  ring: "focus:border-blue-400" },
  en: { flag: "🇬🇧", label: "English",      tab: "bg-emerald-600 text-white",     faint: "bg-emerald-50 border-emerald-200 text-emerald-800", badge: "bg-emerald-100 text-emerald-700", ring: "focus:border-emerald-400" },
  or: { flag: "🇪🇹", label: "Afaan Oromoo", tab: "bg-orange-500 text-white",      faint: "bg-orange-50 border-orange-200 text-orange-800",    badge: "bg-orange-100 text-orange-700",  ring: "focus:border-orange-400" },
  am: { flag: "🇪🇹", label: "አማርኛ",        tab: "bg-purple-600 text-white",      faint: "bg-purple-50 border-purple-200 text-purple-800",    badge: "bg-purple-100 text-purple-700",  ring: "focus:border-purple-400" },
} as const;

function MenuItemForm({ categories, initialData, onSave, onCancel, isSaving }: {
  categories: Category[]; initialData: MenuItem | null;
  onSave: (d: any) => void; onCancel: () => void; isSaving: boolean;
}) {
  const [lang, setLang]   = useState<Lang>("tr");
  const [id, setId]       = useState(initialData?.id || "");
  const [price, setPrice] = useState(initialData?.price?.toString() || "");
  const [category, setCat]= useState(initialData?.category || categories[0]?.id || "");
  const [image, setImage] = useState(initialData?.image || "");
  const [nameMap, setName]= useState<LangMap>(initialData?.name || { tr: "", en: "", or: "", am: "" });
  const [descMap, setDesc]= useState<LangMap>(initialData?.description || { tr: "", en: "", or: "", am: "" });
  const langs: Lang[]     = ["tr", "en", "or", "am"];
  const meta = LANG_META[lang];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
        <h3 className="font-bold text-[#1B2A4A] text-base">{initialData ? "Ürün Düzenle" : "Yeni Ürün Ekle"}</h3>
        <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 transition-colors"><X className="w-5 h-5" /></button>
      </div>

      <div className="p-6 space-y-6">
        {/* Language selector */}
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Düzenleme Dili</p>
          <div className="flex gap-2 flex-wrap">
            {langs.map(l => {
              const m = LANG_META[l];
              const filled = nameMap[l] && descMap[l];
              return (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2",
                    lang === l
                      ? cn(m.tab, "border-transparent shadow-md scale-[1.03]")
                      : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                  )}
                >
                  <span className="text-base">{m.flag}</span>
                  <span>{m.label}</span>
                  {filled && lang !== l && <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language-specific fields */}
        <div className={cn("rounded-xl border-2 p-4 space-y-3", meta.faint)}>
          <p className="text-xs font-bold uppercase tracking-widest opacity-60">{meta.flag} {meta.label} alanları</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-current opacity-70">Ürün Adı</label>
              <input
                value={nameMap[lang]}
                onChange={e => setName({ ...nameMap, [lang]: e.target.value })}
                className={cn("w-full bg-white border-2 border-current/20 rounded-xl px-4 py-2.5 text-sm outline-none transition-colors", meta.ring)}
                placeholder={`Ürün adı (${lang})`}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-current opacity-70">Açıklama</label>
              <input
                value={descMap[lang]}
                onChange={e => setDesc({ ...descMap, [lang]: e.target.value })}
                className={cn("w-full bg-white border-2 border-current/20 rounded-xl px-4 py-2.5 text-sm outline-none transition-colors", meta.ring)}
                placeholder={`Kısa açıklama (${lang})`}
              />
            </div>
          </div>
        </div>

        {/* Common fields */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">ID <span className="text-slate-400 font-normal normal-case">(slug)</span></label>
            <input value={id} onChange={e => setId(e.target.value)} className="input-light" placeholder="ornek-urun" disabled={!!initialData} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-amber-600 uppercase tracking-wider">Fiyat (ETB)</label>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-amber-50 border-2 border-amber-200 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-amber-900 font-semibold outline-none transition-colors" placeholder="45" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Kategori</label>
            <select value={category} onChange={e => setCat(e.target.value)} className="input-light">
              {categories.map(c => <option key={c.id} value={c.id}>{c.name?.tr}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Görsel URL</label>
            <input value={image} onChange={e => setImage(e.target.value)} className="input-light" placeholder="/images/yemek.png" />
          </div>
        </div>

        {/* Doldurulma özeti */}
        <div className="flex flex-wrap gap-2">
          {langs.map(l => {
            const m = LANG_META[l];
            const ok = !!(nameMap[l] && descMap[l]);
            return (
              <span key={l} className={cn("flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full", ok ? m.badge : "bg-slate-100 text-slate-400")}>
                {m.flag} {m.label} {ok ? "✓" : "—"}
              </span>
            );
          })}
        </div>

        <div className="flex gap-3 pt-1">
          <button
            onClick={() => onSave({ id, name: nameMap, description: descMap, price: Number(price), category, image })}
            disabled={isSaving || !nameMap.tr || !price}
            className="flex items-center gap-2 bg-[#1B2A4A] text-white px-6 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-40 hover:bg-[#243760] transition-colors"
          >
            <Check className="w-4 h-4" />{isSaving ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <button onClick={onCancel} className="px-5 py-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl text-sm transition-colors">Vazgeç</button>
        </div>
      </div>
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
            {!editCat && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">ID <span className="text-slate-400 font-normal normal-case">(benzersiz slug)</span></label>
                <input value={form.id} onChange={e => setForm({ ...form, id: e.target.value })} className="input-light" placeholder="starters" />
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Kategori Adı — Her Dilde</p>
              <div className="space-y-2">
                {(["tr","en","or","am"] as Lang[]).map(l => {
                  const m = LANG_META[l];
                  const key = l as "tr"|"en"|"or"|"am";
                  return (
                    <div key={l} className={cn("flex items-center gap-3 rounded-xl border-2 px-4 py-3", m.faint)}>
                      <span className="text-xl flex-shrink-0">{m.flag}</span>
                      <span className="text-xs font-bold w-24 flex-shrink-0 opacity-70">{m.label}</span>
                      <input
                        value={form[key]}
                        onChange={e => setForm({ ...form, [key]: e.target.value })}
                        className={cn("flex-1 bg-white border-2 border-current/20 rounded-lg px-3 py-2 text-sm outline-none transition-colors", m.ring)}
                        placeholder={l === "tr" ? "Başlangıçlar" : l === "en" ? "Starters" : l === "or" ? "Calqabee" : "ቀዳሚ ምግቦች"}
                      />
                      {form[key] && <span className="text-green-500 font-bold text-sm flex-shrink-0">✓</span>}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => saveMutation.mutate({ id: form.id, name: { tr: form.tr, en: form.en, or: form.or, am: form.am }, order: editCat?.order || categories.length + 1 })}
                disabled={saveMutation.isPending || !form.tr}
                className="flex items-center gap-2 bg-[#1B2A4A] text-white px-6 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-40 hover:bg-[#243760] transition-colors"
              >
                <Check className="w-4 h-4" />{saveMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
              </button>
              <button onClick={() => { setShowForm(false); setEditCat(null); }} className="px-5 py-2.5 text-slate-400 hover:bg-slate-100 rounded-xl text-sm transition-colors">Vazgeç</button>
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
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-end gap-3">
          <Field label="Konum" className="flex-1">
            <input value={newLoc} onChange={e => setNewLoc(e.target.value)} className="input-light" placeholder="İç Salon, Bahçe..." />
          </Field>
          <button onClick={() => addMutation.mutate()} className="flex items-center gap-2 bg-[#1B2A4A] text-white px-4 py-2.5 rounded-xl font-semibold text-sm mb-0.5"><Check className="w-4 h-4" />Ekle</button>
          <button onClick={() => setShowAdd(false)} className="p-2.5 mb-0.5 hover:bg-slate-100 rounded-xl text-slate-400"><X className="w-5 h-5" /></button>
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
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
        <Field label="Restoran Adı">
          <input value={name} onChange={e => setName(e.target.value)} className="input-light" />
        </Field>
        <Field label="Logo URL">
          <input value={logoUrl} onChange={e => setLogoUrl(e.target.value)} className="input-light" placeholder="https://... veya /logo.png" />
        </Field>
        {logoUrl && (
          <div className="flex justify-center p-6 bg-slate-50 rounded-xl border border-slate-100">
            <img src={logoUrl} alt="Önizleme" className="h-20 object-contain" />
          </div>
        )}
        <button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="flex items-center gap-2 bg-[#1B2A4A] text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-[#243760] transition-colors disabled:opacity-40">
          <Check className="w-4 h-4" />{saveMutation.isPending ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
        </button>
        {saveMutation.isSuccess && <p className="text-green-600 text-sm font-medium">✓ Başarıyla kaydedildi</p>}
      </div>
    </div>
  );
}

/* ═══════════════════════ HELPERS ═══════════════════════ */
function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}
