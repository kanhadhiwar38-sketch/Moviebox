import { motion } from 'motion/react';
import { Crown, Download, Calendar, Edit3, Bookmark, Clock, Settings, LogOut, ChevronRight } from 'lucide-react';

export default function ProfileScreen({ onLogout }: { onLogout: () => void }) {
  const user = JSON.parse(localStorage.getItem('moviePlayUser') || '{}');
  const isPremium = user.premiumExpiry && Number(user.premiumExpiry) > Date.now();

  const menuItems = [
    { icon: Crown, label: 'Subscription Plans', color: 'text-yellow-500' },
    { icon: Download, label: 'My Downloads', color: 'text-blue-400' },
    { icon: Calendar, label: 'Upcoming Releases', color: 'text-purple-400' },
    { icon: Edit3, label: 'Edit Profile', color: 'text-slate-300' },
    { icon: Bookmark, label: 'My Watchlist', color: 'text-slate-300' },
    { icon: Clock, label: 'Watch History', color: 'text-slate-300' },
    { icon: Settings, label: 'App Settings', color: 'text-slate-300' },
  ];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex flex-col items-center text-center mb-8 pt-8">
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-red-600 overflow-hidden shadow-[0_0_20px_rgba(229,9,20,0.4)]">
            <img src="https://i.pravatar.cc/150?img=11" alt="Profile" className="w-full h-full object-cover" />
          </div>
          <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-900 ${isPremium ? 'bg-yellow-500 text-black' : 'bg-red-600 text-white'}`}>
            {isPremium ? 'PREMIUM' : 'FREE'}
          </div>
        </div>
        <h2 className="text-2xl font-bold">{user.name || 'Guest User'}</h2>
        <p className="text-slate-400 text-sm mb-4">{user.email || 'guest@movieplay.com'}</p>
        
        {!isPremium && (
          <button className="bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold px-6 py-2.5 rounded-full flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_15px_rgba(234,179,8,0.4)]">
            <Crown size={18} /> Upgrade to Premium
          </button>
        )}
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden mb-6">
        {menuItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button key={idx} className="w-full flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors last:border-0">
              <div className="flex items-center gap-4">
                <Icon size={20} className={item.color} />
                <span className="font-medium">{item.label}</span>
              </div>
              <ChevronRight size={18} className="text-slate-500" />
            </button>
          );
        })}
      </div>

      <button onClick={onLogout} className="w-full bg-red-500/10 border border-red-500/50 text-red-500 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-colors mb-8">
        <LogOut size={20} /> Log Out
      </button>
    </div>
  );
}
