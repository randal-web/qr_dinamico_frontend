import React, { useState, useEffect, useMemo } from 'react';
import './index.css';
import QRCode from 'qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Trash2, Download, ExternalLink, X, Globe, 
  QrCode as QrIcon, Settings, LayoutDashboard, 
  BarChart3, LifeBuoy, Search, Copy, Check, TrendingUp, History
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface QR {
  id: string;
  name: string;
  target_url: string;
  scan_count: number;
  created_at: string;
}

function App() {
  const [qrs, setQrs] = useState<QR[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQr, setEditingQr] = useState<QR | null>(null);
  const [formData, setFormData] = useState({ name: '', target_url: '' });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchQrs();
  }, []);

  const fetchQrs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/qrs`);
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
      }
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Respuesta no es JSON:", text.slice(0, 100));
        throw new TypeError("El servidor no devolvió JSON.");
      }
      const data = await response.json();
      setQrs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error detallado fetching QRs:', err);
    } finally {
      setTimeout(() => setLoading(false), 400);
    }
  };

  const totalScans = useMemo(() => qrs.reduce((acc, curr) => acc + (curr.scan_count || 0), 0), [qrs]);
  
  const recentQrs = useMemo(() => [...qrs].slice(0, 3), [qrs]);
  
  const topPerformingQrs = useMemo(() => 
    [...qrs].sort((a, b) => (b.scan_count || 0) - (a.scan_count || 0)).slice(0, 3), 
  [qrs]);

  const filteredQrs = useMemo(() => qrs.filter(qr => 
    qr.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    qr.target_url.toLowerCase().includes(searchQuery.toLowerCase())
  ), [qrs, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingQr ? `${API_URL}/api/qrs/${editingQr.id}` : `${API_URL}/api/qrs`;
    const method = editingQr ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setEditingQr(null);
        setFormData({ name: '', target_url: '' });
        fetchQrs();
      }
    } catch (err) {
      console.error('Error saving QR:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este QR?')) return;
    try {
      await fetch(`${API_URL}/api/qrs/${id}`, { method: 'DELETE' });
      fetchQrs();
    } catch (err) {
      console.error('Error deleting QR:', err);
    }
  };

  const openEditModal = (qr: QR) => {
    setEditingQr(qr);
    setFormData({ name: qr.name, target_url: qr.target_url });
    setIsModalOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-slate-900 selection:text-white">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col fixed h-screen z-40">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="bg-slate-950 p-2.5 rounded-2xl shadow-xl shadow-slate-200">
            <QrIcon className="text-white" size={22} />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-950">
            QR Studio
          </span>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarLink 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
          />
          <SidebarLink 
            icon={<QrIcon size={20} />} 
            label="Mis Códigos QR" 
            active={activeTab === 'qrs'} 
            onClick={() => setActiveTab('qrs')}
          />
          <SidebarLink 
            icon={<BarChart3 size={20} />} 
            label="Estadísticas" 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')}
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <SidebarLink icon={<LifeBuoy size={20} />} label="Soporte" onClick={() => {}} />
          <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Plan Actual</p>
            <p className="text-sm font-bold text-slate-900">Pro Developer</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-72 flex-1 p-10">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight">
              {activeTab === 'dashboard' ? 'Resumen General' : activeTab === 'qrs' ? 'Gestión de QRs' : 'Analíticas Detalladas'}
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              {activeTab === 'dashboard' ? 'Bienvenido de nuevo. Así va tu rendimiento hoy.' : 
               activeTab === 'qrs' ? 'Administra y personaliza tus enlaces dinámicos.' : 
               'Análisis profundo del impacto de tus códigos QR.'}
            </p>
          </div>
          
          <button 
            onClick={() => {
              setEditingQr(null);
              setFormData({ name: '', target_url: '' });
              setIsModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="mr-2" size={20} />
            Nuevo Código QR
          </button>
        </header>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-40"
            >
              <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-950 rounded-full animate-spin"></div>
              <p className="mt-4 text-slate-500 font-medium tracking-tight">Cargando datos desde PostgreSQL...</p>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardHome 
                  qrs={qrs} 
                  totalScans={totalScans} 
                  recentQrs={recentQrs} 
                  topQrs={topPerformingQrs}
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                />
              )}
              {activeTab === 'qrs' && (
                <QRManager 
                  filteredQrs={filteredQrs} 
                  searchQuery={searchQuery} 
                  setSearchQuery={setSearchQuery} 
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                />
              )}
              {activeTab === 'stats' && (
                <AnalyticsView qrs={qrs} totalScans={totalScans} apiUrl={API_URL} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-4xl shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-950 leading-tight">
                      {editingQr ? 'Editar Configuración' : 'Crear Enlace Mágico'}
                    </h2>
                    <p className="text-slate-500 font-medium mt-1">Configura el destino de tu código dinámico.</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all">
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Alias del QR</label>
                    <input
                      type="text"
                      placeholder="Ej: Campaña Primavera 2026"
                      className="input-field"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">URL de Destino Final</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-950 transition-colors">
                        <Globe size={18} />
                      </div>
                      <input
                        type="url"
                        placeholder="https://tu-sitio.com/promo"
                        className="input-field pl-12"
                        value={formData.target_url}
                        onChange={(e) => setFormData({ ...formData, target_url: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-6 flex gap-4">
                    <button type="submit" className="btn-primary flex-1 py-4 text-lg">
                      {editingQr ? 'Actualizar Enlace' : 'Generar QR Dinámico'}
                    </button>
                    <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary px-8">
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- View Components ---

function DashboardHome({ qrs, totalScans, recentQrs, topQrs }: any) {
  return (
    <div className="space-y-12">
      <div className="grid grid-cols-3 gap-6">
        <StatCard label="QRs Activos" value={qrs.length.toString()} trend="+2 hoy" icon={<QrIcon size={24} />} />
        <StatCard label="Escaneos Totales" value={totalScans.toLocaleString()} trend="Tiempo Real" icon={<BarChart3 size={24} />} />
        <StatCard label="Rendimiento Promedio" value={`${qrs.length > 0 ? (totalScans / qrs.length).toFixed(1) : 0}`} trend="Escaneos / QR" icon={<TrendingUp size={24} />} />
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="bg-white rounded-4xl p-8 border border-slate-200 shadow-premium">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-950 flex items-center gap-2">
              <History size={20} className="text-slate-400" />
              Actividad Reciente
            </h3>
          </div>
          <div className="space-y-4">
            {recentQrs.length === 0 ? (
              <p className="text-slate-400 text-sm font-medium py-4">No hay actividad reciente.</p>
            ) : (
              recentQrs.map((qr: any) => (
                <div key={qr.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                      <QrIcon size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-950 truncate max-w-[150px]">{qr.name}</p>
                      <p className="text-xs font-medium text-slate-400">{new Date(qr.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-950">{qr.scan_count} escaneos</p>
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Activo</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-4xl p-8 border border-slate-200 shadow-premium">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-950 flex items-center gap-2">
              <TrendingUp size={20} className="text-slate-400" />
              Mejor Rendimiento
            </h3>
          </div>
          <div className="space-y-4">
            {topQrs.length === 0 ? (
              <p className="text-slate-400 text-sm font-medium py-4">Sin datos de rendimiento.</p>
            ) : (
              topQrs.map((qr: any, idx: number) => (
                <div key={qr.id} className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100">
                  <div className="text-lg font-black text-slate-200 w-6">0{idx + 1}</div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-950">{qr.name}</p>
                    <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-slate-950 rounded-full" 
                        style={{ width: `${(qr.scan_count / (topQrs[0].scan_count || 1)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-950">{qr.scan_count}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function QRManager({ filteredQrs, searchQuery, setSearchQuery, onEdit, onDelete }: any) {
  return (
    <section className="bg-white rounded-4xl border border-slate-200 p-8 shadow-premium overflow-hidden">
      <div className="flex items-center justify-between mb-8 gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por nombre o URL..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-slate-950/10 transition-all outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredQrs.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100 text-slate-400">
            <QrIcon size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-950">No se encontraron resultados</h3>
          <p className="text-slate-500 mt-2 font-medium">Prueba con otra búsqueda o crea un nuevo código.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filteredQrs.map((qr: any, index: number) => (
            <QrCard 
              key={qr.id} 
              qr={qr} 
              index={index}
              onEdit={() => onEdit(qr)} 
              onDelete={() => onDelete(qr.id)} 
            />
          ))}
        </div>
      )}
    </section>
  );
}

function AnalyticsView({ qrs, totalScans, apiUrl }: any) {
  const [globalStats, setGlobalStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/stats/global`);
        const data = await response.json();
        setGlobalStats(data);
      } catch (err) {
        console.error('Error fetching global stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGlobalStats();
  }, [apiUrl]);

  const maxScans = Math.max(...qrs.map((q: any) => q.scan_count || 0), 1);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-40">
      <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-950 rounded-full animate-spin"></div>
      <p className="mt-4 text-slate-500 font-medium">Analizando tráfico en tiempo real...</p>
    </div>
  );

  return (
    <div className="space-y-10">
      {/* Distribución de Tráfico */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DataCard title="Sistemas Operativos" data={globalStats?.os} icon={<Settings size={18} />} />
        <DataCard title="Navegadores" data={globalStats?.browsers} icon={<Globe size={18} />} />
        <DataCard title="Dispositivos" data={globalStats?.devices} icon={<QrIcon size={18} />} />
      </div>

      <div className="bg-white rounded-4xl border border-slate-200 shadow-premium overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-slate-950">Impacto Visual por Código</h3>
            <p className="text-slate-500 text-sm mt-1 font-medium">Rendimiento comparativo de tus QRs.</p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black text-slate-950">{totalScans.toLocaleString()}</span>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Escaneos</p>
          </div>
        </div>
        <div className="p-8 space-y-6">
          {qrs.map((qr: any) => (
            <div key={qr.id} className="space-y-2">
              <div className="flex justify-between text-sm font-bold">
                <span className="text-slate-950">{qr.name}</span>
                <span className="text-slate-400">{qr.scan_count} / {totalScans}</span>
              </div>
              <div className="h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(qr.scan_count / maxScans) * 100}%` }}
                  transition={{ duration: 1, ease: "circOut" }}
                  className="h-full bg-slate-950 rounded-full shadow-lg"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DataCard({ title, data, icon }: { title: string, data: any[], icon: React.ReactNode }) {
  const total = data?.reduce((acc: number, curr: any) => acc + parseInt(curr.count), 0) || 1;

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm group hover:border-slate-300 transition-all">
      <div className="flex items-center gap-3 mb-8 text-slate-400 group-hover:text-slate-950 transition-colors">
        <div className="p-2 bg-slate-50 rounded-xl">{icon}</div>
        <h4 className="text-xs font-bold text-slate-950 uppercase tracking-widest">{title}</h4>
      </div>
      <div className="space-y-5">
        {data && data.length > 0 ? (
          data.slice(0, 5).map((item: any, idx: number) => {
            const label = item.os || item.browser || item.device_type || 'Otros';
            const percentage = Math.round((parseInt(item.count) / total) * 100);
            return (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-500">{label}</span>
                  <span className="text-slate-950">{percentage}%</span>
                </div>
                <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className="h-full bg-slate-950/20 rounded-full"
                  />
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-6 text-center">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Sin datos aún</p>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Internal Helper Components ---

function SidebarLink({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all duration-200",
        active 
          ? "bg-slate-950 text-white shadow-lg shadow-slate-200" 
          : "text-slate-500 hover:text-slate-950 hover:bg-slate-50"
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function StatCard({ label, value, trend, icon }: { label: string, value: string, trend: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-8 rounded-4xl border border-slate-200 shadow-premium group hover:border-slate-300 transition-all">
      <div className="flex justify-between items-start mb-4">
        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">{label}</p>
        <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-slate-950 group-hover:text-white transition-all">
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-3">
        <span className="text-4xl font-extrabold text-slate-950 tracking-tighter">{value}</span>
        <span className="text-emerald-500 text-xs font-bold mb-1.5 flex items-center gap-1">
          <TrendingUp size={12} />
          {trend}
        </span>
      </div>
    </div>
  );
}

function QrCard({ qr, index, onEdit, onDelete }: { qr: QR; index: number; onEdit: () => void; onDelete: () => void }) {
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Usamos window.location.origin para que el QR apunte a tu dominio de Vercel
  const redirectUrl = `${window.location.origin}/r/${qr.id}`;

  useEffect(() => {
    QRCode.toDataURL(redirectUrl, { 
      width: 600, 
      margin: 1,
      color: { dark: '#020617', light: '#ffffff' },
      errorCorrectionLevel: 'H'
    }, (err: any, url: string) => {
      if (!err) setQrImageUrl(url);
    });
  }, [redirectUrl]);

  const downloadQr = () => {
    const link = document.createElement('a');
    link.href = qrImageUrl;
    link.download = `qr-${qr.name.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.click();
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(redirectUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-slate-50 rounded-[2.5rem] border border-slate-200 p-8 hover:bg-white hover:border-slate-300 hover:shadow-premium-hover transition-all duration-300 group relative"
    >
      <div className="flex justify-between items-start mb-8">
        <div className="flex-1 min-w-0 pr-4">
          <h3 className="text-xl font-bold text-slate-950 truncate leading-none mb-2">
            {qr.name}
          </h3>
          <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-slate-950 transition-colors">
            <Globe size={14} />
            <span className="text-xs font-bold uppercase tracking-wider truncate">{new URL(qr.target_url).hostname}</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-emerald-600 font-bold text-[10px] bg-emerald-50 w-fit px-2 py-0.5 rounded-full border border-emerald-100 uppercase tracking-widest">
            <BarChart3 size={10} />
            {qr.scan_count || 0} escaneos
          </div>
        </div>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
          <button onClick={onEdit} className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-slate-950 hover:border-slate-950 transition-all shadow-sm">
            <Settings size={16} />
          </button>
          <button onClick={onDelete} className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 hover:border-red-100 hover:bg-red-50 transition-all shadow-sm">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="relative aspect-square bg-white rounded-3xl flex items-center justify-center p-6 shadow-sm border border-slate-100 mb-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-50 to-white opacity-50"></div>
        {qrImageUrl ? (
          <img src={qrImageUrl} alt="QR Code" className="w-full h-full relative z-10" />
        ) : (
          <div className="animate-pulse bg-slate-100 w-full h-full rounded-2xl"></div>
        )}
      </div>

      <div className="space-y-3">
        <button 
          onClick={downloadQr}
          className="w-full flex items-center justify-center gap-2 bg-slate-950 text-white py-3.5 rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all active:scale-[0.98] shadow-lg shadow-slate-200"
        >
          <Download size={18} />
          Descargar Activo
        </button>
        
        <div className="flex gap-2">
          <button 
            onClick={copyToClipboard}
            className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200 py-3 rounded-2xl font-bold text-xs text-slate-600 hover:bg-slate-50 transition-all"
          >
            {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            {copied ? 'Copiado' : 'Copiar URL'}
          </button>
          <button 
            onClick={() => window.open(redirectUrl, '_blank')}
            className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-all"
          >
            <ExternalLink size={16} />
          </button>
        </div>
      </div>

      <div className="absolute top-4 right-4 px-3 py-1 bg-white/80 backdrop-blur rounded-full border border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-tighter z-10">
        ID: {qr.id}
      </div>
    </motion.div>
  );
}

export default App;
