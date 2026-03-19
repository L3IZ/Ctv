import React from 'react';
import { Tv, Star, Play, Search, Filter } from 'lucide-react';

export const IPTVPage: React.FC = () => {
  const categories = [
    'Favoritos', 'Esportes', 'Notícias', 'Documentários', 'Filmes', 'Séries', 'Kids', 'Música'
  ];

  return (
    <div className="p-6 md:p-12 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white mb-2">IPTV</h1>
          <p className="text-zinc-400">Canais de TV ao vivo de todo o mundo.</p>
        </div>
        
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Buscar canal..."
              className="bg-zinc-900 border border-white/5 rounded-xl pl-12 pr-4 py-3 text-white focus:ring-2 focus:ring-red-600 transition-all outline-none w-full md:w-64"
            />
          </div>
          <button className="bg-zinc-900 border border-white/5 p-3 rounded-xl text-zinc-400 hover:text-white transition-colors">
            <Filter className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-8">
        {categories.map((cat, i) => (
          <button 
            key={cat} 
            className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
              i === 0 ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-900/30 rounded-3xl border border-dashed border-white/10 p-12 text-center">
        <div className="w-24 h-24 bg-red-600/10 rounded-full flex items-center justify-center mb-8">
          <Tv className="w-12 h-12 text-red-600" />
        </div>
        <h2 className="text-3xl font-black text-white mb-4">Central de Canais</h2>
        <p className="text-zinc-500 max-w-md mb-8">
          Estamos integrando as melhores listas de IPTV para você. Em breve você poderá assistir seus canais favoritos diretamente aqui.
        </p>
        <div className="inline-flex items-center gap-2 bg-red-600 text-white px-8 py-3 rounded-full font-black text-xl tracking-[0.3em] animate-pulse">
          EM BREVE
        </div>
      </div>
    </div>
  );
};
