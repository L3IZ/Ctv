import React from 'react';
import { 
  Home, 
  Tv, 
  Film, 
  Monitor, 
  Puzzle, 
  Search, 
  Heart, 
  History, 
  User,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout }) => {
  const menuItems = [
    { id: 'assistir', icon: Home, label: 'Assistir' },
    { id: 'iptv', icon: Tv, label: 'IPTV' },
    { id: 'filmes', icon: Film, label: 'Filmes' },
    { id: 'series', icon: Monitor, label: 'Séries' },
    { id: 'addons', icon: Puzzle, label: 'Addons' },
  ];

  const secondaryItems = [
    { id: 'favoritos', icon: Heart, label: 'Favoritos' },
    { id: 'historico', icon: History, label: 'Histórico' },
    { id: 'conta', icon: User, label: 'Conta' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-20 md:w-64 bg-zinc-950 border-r border-white/5 flex flex-col z-50">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center font-black text-white">CW</div>
        <h1 className="hidden md:block text-red-600 text-xl font-black tracking-tighter">CTV WIDNDO</h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 p-3 rounded-lg transition-all ${
              activeTab === item.id 
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' 
                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="hidden md:block font-medium">{item.label}</span>
          </button>
        ))}

        <div className="h-[1px] bg-white/5 my-6" />

        {secondaryItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 p-3 rounded-lg transition-all ${
              activeTab === item.id 
                ? 'bg-zinc-800 text-white' 
                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="hidden md:block font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 p-3 rounded-lg text-zinc-400 hover:bg-red-600/10 hover:text-red-500 transition-all"
        >
          <LogOut className="w-6 h-6" />
          <span className="hidden md:block font-medium">Sair</span>
        </button>
      </div>
    </aside>
  );
};
