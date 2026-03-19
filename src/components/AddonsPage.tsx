import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Puzzle, Plus, Check, Trash2, ExternalLink, Info, X, Loader2, Settings } from 'lucide-react';
import { Addon } from '../types';
import { stremioService } from '../services/stremioService';

interface AddonsPageProps {
  addons: Addon[];
  setAddons: React.Dispatch<React.SetStateAction<Addon[]>>;
}

export const AddonsPage: React.FC<AddonsPageProps> = ({ addons, setAddons }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAddonUrl, setNewAddonUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamingServer, setStreamingServer] = useState(() => localStorage.getItem('ctv_streaming_server') || 'http://127.0.0.1:11470');

  const handleSaveStreamingServer = (url: string) => {
    setStreamingServer(url);
    localStorage.setItem('ctv_streaming_server', url);
  };

  const handleInstall = async (id: string) => {
    const addon = addons.find(a => a.id === id);
    if (addon?.type === 'stremio' && addon.manifestUrl && !addon.manifest) {
      setIsLoading(true);
      try {
        const manifest = await stremioService.fetchManifest(addon.manifestUrl);
        setAddons(prev => prev.map(a => a.id === id ? { ...a, installed: true, manifest } : a));
      } catch (err) {
        console.error('Error fetching manifest:', err);
        setError('Não foi possível carregar o manifesto do addon.');
      } finally {
        setIsLoading(false);
      }
    } else {
      setAddons(prev => prev.map(a => a.id === id ? { ...a, installed: true } : a));
    }
  };

  const handleUninstall = (id: string) => {
    setAddons(prev => prev.map(a => a.id === id ? { ...a, installed: false } : a));
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddonUrl) return;

    setIsLoading(true);
    setError(null);

    try {
      // Check if it's a Stremio manifest
      if (newAddonUrl.endsWith('/manifest.json') || newAddonUrl.includes('strem.io')) {
        const manifest = await stremioService.fetchManifest(newAddonUrl);
        
        const newAddon: Addon = {
          id: manifest.id || Math.random().toString(36).substr(2, 9),
          name: manifest.name,
          description: manifest.description || 'Addon Stremio instalado via URL.',
          version: manifest.version || '1.0.0',
          installed: true,
          type: 'stremio',
          manifestUrl: newAddonUrl,
          manifest: manifest
        };

        setAddons(prev => {
          // Check if already exists
          if (prev.some(a => a.id === newAddon.id)) {
            setError('Este addon já está instalado.');
            return prev;
          }
          return [...prev, newAddon];
        });
        
        if (!error) {
          setNewAddonUrl('');
          setIsModalOpen(false);
        }
      } else {
        // Fallback for internal/other addons
        const name = newAddonUrl.split('/').pop()?.replace('.json', '') || 'Novo Addon';
        const newAddon: Addon = {
          id: Math.random().toString(36).substr(2, 9),
          name: name.charAt(0).toUpperCase() + name.slice(1),
          description: 'Addon personalizado adicionado via URL.',
          version: '1.0.0',
          installed: true,
          type: 'internal'
        };
        setAddons(prev => [...prev, newAddon]);
        setNewAddonUrl('');
        setIsModalOpen(false);
      }
    } catch (err) {
      console.error('Error adding addon:', err);
      setError('Não foi possível carregar o manifesto do addon. Verifique a URL.');
    } finally {
      setIsLoading(false);
    }
  };

  const installedAddons = addons.filter(a => a.installed);

  return (
    <div className="p-6 md:p-12 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white mb-2">Meus Addons</h1>
          <p className="text-zinc-400">Gerencie suas extensões e integrações instaladas.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-red-600 text-white font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
        >
          <Plus className="w-5 h-5" /> Adicionar Addon
        </button>
      </div>

      {/* Streaming Server Settings */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-500/10 rounded-lg">
            <Settings className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Servidor de Streaming</h2>
            <p className="text-xs text-zinc-500">Necessário para reproduzir torrents de addons Stremio.</p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input 
              type="text" 
              value={streamingServer}
              onChange={(e) => handleSaveStreamingServer(e.target.value)}
              placeholder="http://127.0.0.1:11470"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/50"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500 bg-zinc-800/50 px-4 py-3 rounded-xl border border-zinc-700/50">
            <div className={`w-2 h-2 rounded-full ${streamingServer.includes('127.0.0.1') ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {streamingServer.includes('127.0.0.1') ? 'Servidor Local (Recomendado)' : 'Servidor Remoto'}
          </div>
        </div>
      </div>

      {/* Installed Addons List */}
      <div className="mb-16">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Puzzle className="text-red-600 w-5 h-5" /> Addons Instalados
        </h2>
        
        {installedAddons.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {installedAddons.map((addon) => (
              <motion.div 
                key={addon.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-900/50 border border-white/5 p-4 rounded-xl flex items-center justify-between group hover:bg-zinc-900 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center text-red-500">
                    <Puzzle className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-white">{addon.name}</span>
                </div>
                
                <button 
                  onClick={() => handleUninstall(addon.id)}
                  className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  title="Remover addon"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-zinc-900/30 border border-dashed border-white/10 rounded-2xl p-12 text-center">
            <Puzzle className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-zinc-500">Não há addons adicionados</h3>
            <p className="text-zinc-600 text-sm mt-1">Clique em "Adicionar Addon" para começar.</p>
          </div>
        )}
      </div>

      {/* Available Addons */}
      <div>
        <h2 className="text-xl font-bold text-white mb-6">Explorar Addons</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {addons.filter(a => !a.installed).map((addon) => (
            <motion.div 
              key={addon.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-zinc-900 border border-white/5 p-6 rounded-2xl flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center text-red-500">
                  <Puzzle className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-800 px-2 py-1 rounded">v{addon.version}</span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">{addon.name}</h3>
              <p className="text-zinc-400 text-sm mb-6 flex-1">{addon.description}</p>
              
              <button 
                onClick={() => handleInstall(addon.id)}
                className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-zinc-200 transition-colors"
              >
                Instalar
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-zinc-900 p-8 rounded-2xl border border-white/10 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-white">Novo Addon</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleAddCustom} className="space-y-6">
                <div>
                  <label className="block text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">URL do Manifesto</label>
                  <input 
                    type="url" 
                    placeholder="https://exemplo.com/manifest.json"
                    required
                    disabled={isLoading}
                    className="w-full bg-zinc-800 border-none rounded-xl p-4 text-white focus:ring-2 focus:ring-red-600 transition-all outline-none disabled:opacity-50"
                    value={newAddonUrl}
                    onChange={(e) => setNewAddonUrl(e.target.value)}
                  />
                  {error && (
                    <p className="text-red-500 text-xs mt-2 font-medium">{error}</p>
                  )}
                </div>
                
                <div className="bg-zinc-800/50 p-4 rounded-xl flex gap-3">
                  <Info className="w-5 h-5 text-zinc-500 flex-shrink-0" />
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Certifique-se de que a URL é de uma fonte confiável. Addons Stremio são suportados.
                  </p>
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    'Instalar Addon'
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
