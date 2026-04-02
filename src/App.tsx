import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell } from 'lucide-react';

// Components
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import HomeScreen from './components/HomeScreen';
import DetailsModal from './components/DetailsModal';
import BottomNav from './components/BottomNav';
import ProfileScreen from './components/ProfileScreen';

// Hooks
import { useAppData } from './hooks/useAppData';

function MainApp({ onLogout }: { onLogout: () => void; key?: string }) {
  const [currentTab, setCurrentTab] = useState('home');
  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const { banners, dynamicCategories, loading } = useAppData();

  return (
    <motion.div 
      key="main"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-screen flex flex-col"
    >
      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-gradient-to-b from-black/80 to-transparent p-4 flex justify-between items-center backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-black text-xl shadow-[0_0_15px_rgba(229,9,20,0.5)]">
            M
          </div>
          <span className="font-bold text-xl tracking-wider hidden sm:block">MOVIEPLAY</span>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-md">
            <Search size={20} />
          </button>
          <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-md relative">
            <Bell size={20} />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-600 rounded-full border-2 border-slate-900"></span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          </div>
        ) : (
          <>
            {currentTab === 'home' && <HomeScreen onSelectMovie={setSelectedMovie} banners={banners} categories={dynamicCategories} />}
            {currentTab === 'movies' && <HomeScreen onSelectMovie={setSelectedMovie} filter="Movie" banners={banners} categories={dynamicCategories} />}
            {currentTab === 'anime' && <HomeScreen onSelectMovie={setSelectedMovie} filter="Anime" banners={banners} categories={dynamicCategories} />}
            {currentTab === 'profile' && <ProfileScreen onLogout={onLogout} />}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Details Modal */}
      <AnimatePresence>
        {selectedMovie && (
          <DetailsModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function App() {
  const [appState, setAppState] = useState<'splash' | 'auth' | 'main'>('splash');

  useEffect(() => {
    // Simulate splash screen
    const timer = setTimeout(() => {
      const user = localStorage.getItem('moviePlayUser');
      if (user) {
        setAppState('main');
      } else {
        setAppState('auth');
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = () => setAppState('main');

  const handleLogout = () => {
    localStorage.removeItem('moviePlayUser');
    setAppState('auth');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans overflow-hidden selection:bg-red-500/30">
      <AnimatePresence mode="wait">
        {appState === 'splash' && <SplashScreen key="splash" onComplete={() => setAppState('auth')} />}
        {appState === 'auth' && <AuthScreen key="auth" onLogin={handleLogin} />}
        {appState === 'main' && <MainApp key="main" onLogout={handleLogout} />}
      </AnimatePresence>
    </div>
  );
}