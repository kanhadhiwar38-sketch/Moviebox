import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Pause, RotateCcw, RotateCw, Settings, Languages, Maximize, Loader2 } from 'lucide-react';
import Hls from 'hls.js';

export default function VideoPlayer({ 
  movie, 
  onClose 
}: { 
  movie: any, 
  onClose: () => void 
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);
  const [hlsInstance, setHlsInstance] = useState<Hls | null>(null);
  
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const sourceUrl = movie.src || movie.url || movie.videoUrl;
  const isEmbed = movie.isEmbed;

  useEffect(() => {
    if (isEmbed) {
      setIsBuffering(false);
      return;
    }

    const video = videoRef.current;
    if (!video || !sourceUrl) return;

    let hls: Hls | null = null;

    if (sourceUrl.includes('.m3u8') && Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hls.loadSource(sourceUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsBuffering(false);
        video.play().catch(() => console.log('Autoplay prevented'));
      });
      setHlsInstance(hls);
    } else {
      video.src = sourceUrl;
      video.addEventListener('loadedmetadata', () => {
        setIsBuffering(false);
        video.play().catch(() => console.log('Autoplay prevented'));
      });
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [sourceUrl, isEmbed]);

  useEffect(() => {
    const handleMouseMove = () => {
      setShowControls(true);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying) setShowControls(false);
      }, 3000);
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('click', handleMouseMove);
    }

    return () => {
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('click', handleMouseMove);
      }
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      videoRef.current.currentTime = percentage * duration;
    }
  };

  const skip = (amount: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += amount;
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    const h = Math.floor(m / 60);
    const mins = m % 60;
    if (h > 0) return `${h}:${mins < 10 ? '0'+mins : mins}:${s < 10 ? '0'+s : s}`;
    return `${m < 10 ? '0'+m : m}:${s < 10 ? '0'+s : s}`;
  };

  return (
    <div ref={containerRef} className="fixed inset-0 z-[100] bg-black flex flex-col justify-center">
      {isEmbed ? (
        <iframe 
          src={sourceUrl} 
          className="w-full h-full border-none"
          allow="autoplay; encrypted-media; fullscreen"
          allowFullScreen
        ></iframe>
      ) : (
        <>
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={handleTimeUpdate}
            onWaiting={() => setIsBuffering(true)}
            onPlaying={() => setIsBuffering(false)}
            playsInline
          />
          
          {isBuffering && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Loader2 className="w-16 h-16 text-red-600 animate-spin" />
            </div>
          )}

          <div className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-500 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {/* Header */}
            <div className="bg-gradient-to-b from-black/80 to-transparent p-6 flex items-center gap-4">
              <button onClick={onClose} className="p-2 bg-white/20 hover:bg-red-600 rounded-full backdrop-blur-md transition-colors pointer-events-auto">
                <ArrowLeft size={24} />
              </button>
              <h2 className="text-lg font-bold truncate">{movie.title}</h2>
            </div>

            {/* Controls */}
            <div className="bg-gradient-to-t from-black/90 to-transparent p-6 pointer-events-auto">
              {/* Progress Bar */}
              <div 
                className="w-full h-1.5 bg-white/30 rounded-full mb-6 cursor-pointer relative group"
                onClick={handleSeek}
              >
                <div 
                  className="absolute top-0 left-0 h-full bg-red-600 rounded-full"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full scale-0 group-hover:scale-100 transition-transform shadow-[0_0_5px_rgba(0,0,0,0.5)]"></div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <button onClick={togglePlay} className="hover:text-red-500 transition-colors">
                    {isPlaying ? <Pause size={28} /> : <Play size={28} fill="currentColor" />}
                  </button>
                  <button onClick={() => skip(-10)} className="hover:text-red-500 transition-colors">
                    <RotateCcw size={24} />
                  </button>
                  <button onClick={() => skip(10)} className="hover:text-red-500 transition-colors">
                    <RotateCw size={24} />
                  </button>
                  <div className="text-sm font-medium tabular-nums">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <button className="hover:text-red-500 transition-colors">
                    <Languages size={24} />
                  </button>
                  <button className="hover:text-red-500 transition-colors">
                    <Settings size={24} />
                  </button>
                  <button onClick={toggleFullscreen} className="hover:text-red-500 transition-colors">
                    <Maximize size={24} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {isEmbed && (
        <div className="absolute top-4 left-4 z-[101]">
          <button onClick={onClose} className="p-2 bg-black/50 hover:bg-red-600 rounded-full backdrop-blur-md transition-colors border border-white/10 pointer-events-auto">
            <ArrowLeft size={24} />
          </button>
        </div>
      )}
    </div>
  );
}
