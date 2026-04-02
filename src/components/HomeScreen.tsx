import { motion } from 'motion/react';
import { Play, Info, Star } from 'lucide-react';

export default function HomeScreen({ 
  onSelectMovie, 
  filter, 
  banners, 
  categories 
}: { 
  onSelectMovie: (m: any) => void, 
  filter?: string,
  banners: any[],
  categories: any[]
}) {
  const filteredBanners = filter ? banners.filter(b => b.type?.toLowerCase() === filter.toLowerCase()) : banners;
  const heroMovie = filteredBanners.length > 0 ? filteredBanners[0] : null;
  
  const filteredCategories = filter 
    ? categories.map(c => ({ ...c, items: c.items.filter((i: any) => i.type?.toLowerCase() === filter.toLowerCase()) })).filter(c => c.items.length > 0)
    : categories;

  return (
    <div className="pb-8">
      {/* Hero Section */}
      {heroMovie && (
      <div className="relative h-[60vh] md:h-[70vh] w-full">
        <div className="absolute inset-0">
          <img src={heroMovie.img || heroMovie.poster || heroMovie.banner} alt={heroMovie.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/30 to-transparent" />
        </div>
        
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 flex flex-col justify-end">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {heroMovie.badge && (
              <span className="inline-block px-2 py-1 bg-red-600 text-xs font-bold rounded mb-3 shadow-lg">
                {heroMovie.badge}
              </span>
            )}
            <h1 className="text-4xl md:text-6xl font-black mb-2 leading-tight drop-shadow-lg">
              {heroMovie.title}
            </h1>
            <p className="text-slate-300 max-w-md mb-6 line-clamp-2 text-sm md:text-base drop-shadow-md">
              {heroMovie.desc || heroMovie.description || "No description available."}
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => onSelectMovie(heroMovie.originalItem || heroMovie)}
                className="bg-white text-black px-6 py-2.5 rounded-full font-bold flex items-center gap-2 hover:bg-slate-200 transition-colors"
              >
                <Play size={20} fill="currentColor" /> Play
              </button>
              <button 
                onClick={() => onSelectMovie(heroMovie.originalItem || heroMovie)}
                className="bg-white/20 backdrop-blur-md text-white px-6 py-2.5 rounded-full font-bold flex items-center gap-2 hover:bg-white/30 transition-colors"
              >
                <Info size={20} /> Details
              </button>
            </div>
          </motion.div>
        </div>
      </div>
      )}

      {/* Categories */}
      <div className="mt-4 space-y-8">
        {filteredCategories.map((category, idx) => (
          <div key={idx} className="px-4 md:px-8">
            <h2 className="text-lg md:text-xl font-bold mb-4 flex items-center gap-2">
              <div className="w-1 h-6 bg-red-600 rounded-full"></div>
              {category.title}
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
              {category.items.map((movie: any, mIdx: number) => (
                <motion.div
                  key={movie.id || mIdx}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="relative min-w-[140px] md:min-w-[180px] aspect-[2/3] rounded-xl overflow-hidden cursor-pointer snap-start shadow-lg group"
                  onClick={() => onSelectMovie(movie)}
                >
                  <img src={movie.poster || movie.banner || movie.img} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {movie.badge && (
                    <div className="absolute top-2 right-2">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded shadow-md ${movie.badge.includes('UPCOMING') ? 'bg-yellow-500 text-black' : 'bg-red-600 text-white'}`}>
                        {movie.badge}
                      </span>
                    </div>
                  )}
                  
                  <div className="absolute bottom-0 left-0 w-full p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="font-bold text-sm truncate">{movie.title}</h3>
                    <div className="flex items-center gap-1 text-xs text-yellow-500 mt-1">
                      <Star size={12} fill="currentColor" /> {movie.rating > 0 ? movie.rating : 'N/A'}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
