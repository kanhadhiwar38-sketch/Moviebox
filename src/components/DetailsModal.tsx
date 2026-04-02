import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Play, Download, Bookmark, Star, Share2 } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import { getPlayableLink, checkIsEmbed } from '../lib/utils';

export default function DetailsModal({ movie, onClose }: { movie: any, onClose: () => void }) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  if (isPlaying) {
    const playableMovie = {
      ...movie,
      src: getPlayableLink(movie),
      isEmbed: checkIsEmbed(getPlayableLink(movie))
    };
    return <VideoPlayer movie={playableMovie} onClose={() => setIsPlaying(false)} />;
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4"
    >
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full sm:max-w-2xl bg-slate-900 sm:rounded-2xl overflow-hidden h-[85vh] sm:h-auto sm:max-h-[90vh] flex flex-col shadow-2xl border border-white/10"
      >
        {/* Banner */}
        <div className="relative h-64 sm:h-80 shrink-0">
          <img src={movie.img || movie.poster || movie.banner || movie.image} alt={movie.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-red-600 rounded-full backdrop-blur-md transition-colors"
          >
            <X size={20} />
          </button>
          
          <button onClick={handlePlay} className="absolute inset-0 m-auto w-16 h-16 bg-red-600/90 hover:bg-red-600 rounded-full flex items-center justify-center backdrop-blur-md transition-transform hover:scale-110 shadow-[0_0_30px_rgba(229,9,20,0.6)]">
            <Play size={30} fill="currentColor" className="ml-1" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">{movie.title}</h2>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="flex items-center gap-1 text-yellow-500 font-medium">
                  <Star size={14} fill="currentColor" /> {movie.rating > 0 ? movie.rating : 'N/A'}
                </span>
                <span>•</span>
                <span>{movie.language || 'Multi'}</span>
                <span>•</span>
                <span className="px-1.5 py-0.5 bg-white/10 rounded text-xs border border-white/20">HD</span>
                <span>•</span>
                <span>{movie.type}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mb-6">
            <button onClick={handlePlay} className="flex-1 bg-white text-black py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors">
              <Play size={20} fill="currentColor" /> Play
            </button>
            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors border border-white/10">
              <Download size={20} />
            </button>
            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors border border-white/10">
              <Bookmark size={20} />
            </button>
            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors border border-white/10">
              <Share2 size={20} />
            </button>
          </div>

          <p className="text-slate-300 leading-relaxed mb-6">
            {movie.desc || movie.description || "A thrilling adventure that will keep you on the edge of your seat. Experience the journey of a lifetime with breathtaking visuals and an unforgettable story."}
          </p>

          {(movie.castAndCrew && movie.castAndCrew.length > 0) && (
            <div>
              <h3 className="font-bold text-lg mb-3 border-l-4 border-red-600 pl-2">Cast & Crew</h3>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {movie.castAndCrew.map((c: any, i: number) => (
                  <div key={i} className="flex flex-col items-center gap-2 shrink-0">
                    <div className={`w-16 h-16 rounded-full bg-slate-800 border-2 ${c.type === 'director' ? 'border-red-500' : 'border-transparent'} hover:border-red-500 transition-colors overflow-hidden`}>
                      <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-xs text-slate-300 text-center w-16 truncate">{c.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
