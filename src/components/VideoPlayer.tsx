import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  RotateCw, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize,
  ChevronRight,
  X,
  Settings,
  Subtitles
} from 'lucide-react';
import { Movie } from '../types';

interface VideoPlayerProps {
  movie: Movie;
  onClose: () => void;
  onNextEpisode?: () => void;
  isSeries?: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  movie, 
  onClose, 
  onNextEpisode,
  isSeries 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [buffered, setBuffered] = useState(0);
  const [showNextEpisode, setShowNextEpisode] = useState(false);
  const [nextEpisodeTimer, setNextEpisodeTimer] = useState(10);

  // Auto-hide controls
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (showControls && isPlaying) {
      timeout = setTimeout(() => setShowControls(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [showControls, isPlaying]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      
      // Show "Next Episode" in the last 30 seconds for series
      if (isSeries && duration > 0 && duration - videoRef.current.currentTime < 30 && !showNextEpisode) {
        setShowNextEpisode(true);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleProgress = () => {
    if (videoRef.current && videoRef.current.buffered.length > 0) {
      const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
      setBuffered((bufferedEnd / duration) * 100);
    }
  };

  const seek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const skip = (amount: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += amount;
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setVolume(value);
    if (videoRef.current) {
      videoRef.current.volume = value;
      setIsMuted(value === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  // Next Episode Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showNextEpisode && nextEpisodeTimer > 0) {
      timer = setInterval(() => setNextEpisodeTimer(prev => prev - 1), 1000);
    } else if (nextEpisodeTimer === 0 && onNextEpisode) {
      onNextEpisode();
    }
    return () => clearInterval(timer);
  }, [showNextEpisode, nextEpisodeTimer, onNextEpisode]);

  const isEmbed = movie.streamUrl?.includes('vidsrc') || movie.streamUrl?.includes('vidcloud') || movie.streamUrl?.includes('embed');

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden group"
      onMouseMove={() => setShowControls(true)}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Real Video Element or YouTube Iframe or Embed Iframe */}
      {movie.ytId ? (
        <iframe
          className="w-full h-full"
          src={`https://www.youtube.com/embed/${movie.ytId}?autoplay=1&modestbranding=1&rel=0`}
          title={movie.title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => setIsBuffering(false)}
        />
      ) : isEmbed ? (
        <iframe
          className="w-full h-full"
          src={movie.streamUrl}
          title={movie.title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => setIsBuffering(false)}
        />
      ) : (
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          src={movie.streamUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onProgress={handleProgress}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onCanPlay={() => setIsBuffering(false)}
          autoPlay
        />
      )}

      {/* Real Loading Screen */}
      <AnimatePresence>
        {isBuffering && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-50"
          >
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 border-4 border-red-600/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2">Preparando sua experiência</h3>
            <p className="text-zinc-400 animate-pulse">Otimizando conexão e buffering...</p>
            
            {/* Real Progress Feedback */}
            <div className="mt-8 w-64 h-1 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-red-600"
                initial={{ width: '0%' }}
                animate={{ width: `${buffered}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Controls Overlay */}
      <div className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-500 ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0'}`}>
        {/* Top Bar */}
        <div className="p-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <X className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-xl font-bold">{movie.title}</h2>
              {isSeries && <p className="text-sm text-zinc-400">S1:E1 • O Início</p>}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors"><Subtitles className="w-5 h-5" /></button>
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors"><Settings className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Center Play/Pause */}
        <div className="flex items-center justify-center gap-12">
          <button onClick={() => skip(-10)} className="p-4 hover:bg-white/10 rounded-full transition-all hover:scale-110">
            <RotateCcw className="w-8 h-8" />
          </button>
          <button onClick={togglePlay} className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all">
            {isPlaying ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
          </button>
          <button onClick={() => skip(10)} className="p-4 hover:bg-white/10 rounded-full transition-all hover:scale-110">
            <RotateCw className="w-8 h-8" />
          </button>
        </div>

        {/* Bottom Bar */}
        <div className="p-6 bg-gradient-to-t from-black/80 to-transparent space-y-4">
          {/* Progress Bar */}
          <div className="group/progress relative h-1.5 bg-zinc-800 rounded-full cursor-pointer" onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pos = (e.clientX - rect.left) / rect.width;
            seek(pos * duration);
          }}>
            <div className="absolute inset-0 bg-zinc-700/50 rounded-full" style={{ width: `${buffered}%` }} />
            <div className="absolute inset-0 bg-red-600 rounded-full" style={{ width: `${(currentTime / duration) * 100}%` }} />
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-red-600 rounded-full shadow-xl opacity-0 group-hover/progress:opacity-100 transition-opacity"
              style={{ left: `${(currentTime / duration) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="text-sm font-mono">
                {formatTime(currentTime)} <span className="text-zinc-500">/ {formatTime(duration)}</span>
              </div>
              <div className="flex items-center gap-2 group/volume">
                <button onClick={toggleMute}>
                  {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.1" 
                  value={volume} 
                  onChange={handleVolumeChange}
                  className="w-0 group-hover/volume:w-24 transition-all accent-red-600 h-1"
                />
              </div>
            </div>
            <button onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Next Episode Overlay */}
      <AnimatePresence>
        {showNextEpisode && (
          <motion.div 
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            className="absolute bottom-32 right-8 bg-zinc-900/90 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-2xl max-w-xs"
          >
            <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mb-2">Próximo Episódio em {nextEpisodeTimer}s</p>
            <div className="flex gap-4">
              <img src={movie.poster} alt="Next" className="w-16 h-24 object-cover rounded-lg" />
              <div>
                <h4 className="font-bold text-sm mb-2 line-clamp-1">{movie.title}</h4>
                <p className="text-xs text-zinc-400 mb-4">S1:E2 • O Mistério Continua</p>
                <button 
                  onClick={onNextEpisode}
                  className="bg-white text-black text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-zinc-200 transition-colors"
                >
                  Assistir Agora <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
