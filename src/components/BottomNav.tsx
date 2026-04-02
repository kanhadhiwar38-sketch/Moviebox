import { Home, Film, Tv, User } from 'lucide-react';
import { motion } from 'motion/react';

export default function BottomNav({ currentTab, setCurrentTab }: { currentTab: string, setCurrentTab: (t: string) => void }) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'movies', icon: Film, label: 'Movies' },
    { id: 'anime', icon: Tv, label: 'Anime' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[95%] max-w-md bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-full px-6 py-3 flex justify-between items-center z-50 shadow-2xl">
      {navItems.map((item) => {
        const isActive = currentTab === item.id;
        const Icon = item.icon;
        
        return (
          <button
            key={item.id}
            onClick={() => setCurrentTab(item.id)}
            className={`flex flex-col items-center gap-1 relative ${isActive ? 'text-red-500' : 'text-slate-400 hover:text-slate-200'} transition-colors`}
          >
            {isActive && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute -top-3 w-1 h-1 bg-red-500 rounded-full shadow-[0_0_10px_rgba(229,9,20,1)]"
              />
            )}
            <Icon size={20} className={isActive ? 'drop-shadow-[0_0_8px_rgba(229,9,20,0.8)]' : ''} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
