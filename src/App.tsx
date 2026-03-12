import React, { useState, useEffect } from 'react';
import './index.css';
import QRCode from 'qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Trash2, Download, ExternalLink, X, Globe, 
  QrCode as QrIcon, Settings, LayoutDashboard, 
  BarChart3, LifeBuoy, Search, Copy, Check
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const API_URL = 'http://localhost:3001';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface QR {
  id: string;
  name: string;
  target_url: string;
  created_at: string;
}

function App() {
  const [qrs, setQrs] = useState<QR[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQr, setEditingQr] = useState<QR | null>(null);
  const [formData, setFormData] = useState({ name: '', target_url: '' });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('qrs');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchQrs();
  }, []);

  const fetchQrs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/qrs`);
      const data = await response.json();
      setQrs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching QRs:', err);
    } finally {
      setTimeout(() => setLoading(false), 500); // Artificial delay for smooth transition
    }
  };

  const filteredQrs = qrs.filter(qr => 
    qr.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    qr.target_url.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
    <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-brand-100 selection:text-brand-900">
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
              {activeTab === 'qrs' ? 'Gestión de QRs' : activeTab === 'dashboard' ? 'Resumen General' : 'Analíticas'}
            </h1>
            <p className="text-slate-500 mt-1 font-medium">Controla y monitorea tus enlaces dinámicos en tiempo real.</p>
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

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          <StatCard label="QRs Activos" value={qrs.length.toString()} trend="+2 hoy" />
          <StatCard label="Escaneos Totales" value="1,284" trend="+12% vs ayer" />
          <StatCard label="Tasa de Conversión" value="48.2%" trend="+3.4%" />
        </div>

        {/* Search & List */}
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

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20"
              >
                <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-950 rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-500 font-medium">Sincronizando con PostgreSQL...</p>
              </motion.div>
            ) : filteredQrs.length === 0 ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200"
              >
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100 text-slate-400">
                  <QrIcon size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-950">No se encontraron resultados</h3>
                <p className="text-slate-500 mt-2">Prueba con otra búsqueda o crea un nuevo QR.</p>
              </motion.div>
            ) : (
              <motion.div 
                key="list"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
              >
                {filteredQrs.map((qr, index) => (
                  <QrCard 
                    key={qr.id} 
                    qr={qr} 
                    index={index}
                    onEdit={() => openEditModal(qr)} 
                    onDelete={() => handleDelete(qr.id)} 
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Premium Modal */}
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
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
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

function StatCard({ label, value, trend }: { label: string, value: string, trend: string }) {
  return (
    <div className="bg-white p-8 rounded-4xl border border-slate-200 shadow-premium group hover:border-slate-300 transition-all">
      <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mb-3">{label}</p>
      <div className="flex items-end gap-3">
        <span className="text-4xl font-extrabold text-slate-950 tracking-tighter">{value}</span>
        <span className="text-emerald-500 text-sm font-bold mb-1.5">{trend}</span>
      </div>
    </div>
  );
}

function QrCard({ qr, index, onEdit, onDelete }: { qr: QR; index: number; onEdit: () => void; onDelete: () => void }) {
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const redirectUrl = `${API_URL}/r/${qr.id}`;

  useEffect(() => {
    QRCode.toDataURL(redirectUrl, { 
      width: 600, 
      margin: 1,
      color: { dark: '#020617', light: '#ffffff' },
      errorCorrectionLevel: 'H'
    }, (err, url) => {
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
          <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-brand-600 transition-colors">
            <Globe size={14} />
            <span className="text-xs font-bold uppercase tracking-wider truncate">{new URL(qr.target_url).hostname}</span>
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
