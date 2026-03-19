import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Play, 
  Plus, 
  Star, 
  Clock, 
  Calendar, 
  User, 
  Film,
  ExternalLink,
  ChevronRight,
  Youtube,
  Heart
} from 'lucide-react';
import { Movie, Addon, StremioStream } from '../types';
import { tmdbService } from '../services/tmdbService';
import { stremioService } from '../services/stremioService';

interface MovieDetailsProps {
  movie: Movie | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (movie: Movie) => void;
  addons: Addon[];
  onPlay: (movie: Movie, streamUrl?: string, ytId?: string) => void;
}

export const MovieDetails: React.FC<MovieDetailsProps> = ({ 
  movie: initialMovie, 
  onClose,
  isFavorite,
  onToggleFavorite,
  addons,
  onPlay
}) => {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPlatforms, setShowPlatforms] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [stremioStreams, setStremioStreams] = useState<{ addonName: string; streams: StremioStream[] }[]>([]);
  const [loadingStreams, setLoadingStreams] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);

  const checkStreamingServer = async () => {
    const server = localStorage.getItem('ctv_streaming_server') || 'http://127.0.0.1:11470';
    try {
      const response = await fetch(`${server}/stats`, { signal: AbortSignal.timeout(2000) });
      setServerOnline(response.ok);
    } catch (error) {
      setServerOnline(false);
    }
  };

  useEffect(() => {
    if (showPlatforms) {
      checkStreamingServer();
    }
  }, [showPlatforms]);

  useEffect(() => {
    if (initialMovie) {
      setMovie(initialMovie);
      setShowPlatforms(false);
      setShowTrailer(false);
      setStremioStreams([]);
      setSelectedSeason(1);
      setSelectedEpisode(1);
      if (initialMovie.tmdbId) {
        fetchDetails(initialMovie.tmdbId, initialMovie.type);
      }
    } else {
      setMovie(null);
    }
  }, [initialMovie]);

  const fetchDetails = async (id: number, type: 'movie' | 'tv') => {
    setLoading(true);
    try {
      const details = await tmdbService.getDetails(id, type);
      setMovie(details);
    } catch (error) {
      console.error('Error fetching details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStremioStreams = async () => {
    if (!movie || !movie.imdbId) return;
    
    setLoadingStreams(true);
    const stremioAddons = addons.filter(a => a.installed && a.type === 'stremio');
    
    // Stremio ID format: imdbId for movies, imdbId:season:episode for series
    const stremioId = movie.type === 'tv' 
      ? `${movie.imdbId}:${selectedSeason}:${selectedEpisode}`
      : movie.imdbId;

    try {
      const results = await Promise.all(
        stremioAddons.map(async (addon) => {
          if (!addon.manifestUrl) return null;
          const streams = await stremioService.getStreams(
            addon.manifestUrl, 
            movie.type === 'tv' ? 'series' : 'movie', 
            stremioId
          );
          return { addonName: addon.name, streams };
        })
      );
      
      const stremioResults = results.filter((r): r is { addonName: string; streams: StremioStream[] } => r !== null && r.streams.length > 0);
      setStremioStreams(stremioResults);
    } catch (error) {
      console.error('Error fetching Stremio streams:', error);
    } finally {
      setLoadingStreams(false);
    }
  };

  useEffect(() => {
    if (showPlatforms && movie?.imdbId) {
      fetchStremioStreams();
    }
  }, [showPlatforms, movie, selectedSeason, selectedEpisode]);

  if (!initialMovie) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-5xl max-h-[90vh] bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col md:flex-row"
          onClick={(e) => e.stopPropagation()}
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors text-white"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Left Side: Banner & Trailer */}
          <div className="w-full md:w-3/5 relative aspect-video md:aspect-auto bg-black">
            {movie && (
              <>
                {showTrailer && movie.trailerKey ? (
                  <div className="w-full h-full">
                    <iframe
                      src={`https://www.youtube.com/embed/${movie.trailerKey}?autoplay=1`}
                      title="YouTube video player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    ></iframe>
                  </div>
                ) : (
                  <>
                    <img src={movie.banner} alt={movie.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-zinc-900" />
                    
                    <div className="absolute inset-0 flex items-center justify-center">
                      {movie.trailerKey ? (
                        <button 
                          onClick={() => setShowTrailer(true)}
                          className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform group"
                        >
                          <Youtube className="w-8 h-8 text-white fill-current ml-1" />
                        </button>
                      ) : (
                        <div className="bg-black/50 px-4 py-2 rounded-full text-white text-sm">
                          Trailer não disponível
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/50">
                <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {/* Right Side: Info */}
          <div className="w-full md:w-2/5 p-6 md:p-10 overflow-y-auto custom-scrollbar bg-zinc-900">
            {movie && (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">{movie.source || 'TMDB'}</span>
                  <span className="text-zinc-400 text-sm">{movie.type === 'tv' ? 'Série' : 'Filme'}</span>
                </div>

                <h2 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">{movie.title}</h2>

                <div className="flex flex-wrap items-center gap-4 mb-6 text-sm">
                  <div className="flex items-center gap-1 text-yellow-500 font-bold">
                    <Star className="w-4 h-4 fill-current" />
                    <span>{movie.imdbRating}</span>
                  </div>
                  <div className="flex items-center gap-1 text-zinc-400">
                    <Calendar className="w-4 h-4" />
                    <span>{movie.year}</span>
                  </div>
                  {movie.duration && (
                    <div className="flex items-center gap-1 text-zinc-400">
                      <Clock className="w-4 h-4" />
                      <span>{movie.duration}</span>
                    </div>
                  )}
                  <span className="border border-zinc-700 px-2 py-0.5 text-zinc-400 text-xs rounded">{movie.rating}</span>
                </div>

                <p className="text-zinc-300 leading-relaxed mb-8 text-sm md:text-base">
                  {movie.description || 'Nenhuma sinopse disponível.'}
                </p>

                <div className="space-y-4 mb-8">
                  {movie.genre.length > 0 && (
                    <div className="flex gap-2">
                      <span className="text-zinc-500 font-bold w-20">Gênero:</span>
                      <span className="text-zinc-200">{movie.genre.join(', ')}</span>
                    </div>
                  )}
                  {movie.cast.length > 0 && (
                    <div className="flex gap-2">
                      <span className="text-zinc-500 font-bold w-20">Elenco:</span>
                      <span className="text-zinc-200">{movie.cast.join(', ')}</span>
                    </div>
                  )}
                  {movie.director && (
                    <div className="flex gap-2">
                      <span className="text-zinc-500 font-bold w-20">Direção:</span>
                      <span className="text-zinc-200">{movie.director}</span>
                    </div>
                  )}
                  {movie.type === 'tv' && movie.seasons && (
                    <div className="flex gap-2">
                      <span className="text-zinc-500 font-bold w-20">Séries:</span>
                      <span className="text-zinc-200">{movie.seasons} Temporadas • {movie.episodes} Episódios</span>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <span className="text-zinc-500 font-bold w-20">Origem:</span>
                    <span className="text-red-500 font-bold">{movie.source || 'CTV Catálogos'}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => setShowPlatforms(!showPlatforms)}
                    className="w-full bg-white text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors"
                  >
                    <Play className="w-5 h-5 fill-current" /> Assistir Agora
                  </button>

                  {/* YouTube Trailer Button */}
                  {movie.trailerKey && (
                    <button 
                      onClick={() => setShowTrailer(true)}
                      className="w-full bg-zinc-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-700 transition-colors border border-white/5"
                    >
                      <Youtube className="w-5 h-5" /> YouTube Trailer
                    </button>
                  )}
                  
                  <AnimatePresence>
                    {showPlatforms && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-zinc-800/50 rounded-xl p-4 space-y-6 border border-white/5"
                      >
                        {/* Addon Playback Options */}
                        <div className="space-y-6">
                          {/* Internal Addons */}
                          <div>
                            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-3">Addons Internos:</p>
                            <div className="grid grid-cols-1 gap-2">
                              {addons.filter(a => 
                                a.installed && 
                                a.type === 'internal' &&
                                a.name !== 'CTV Catálogos' && 
                                a.compatibleTitles?.includes(movie.title)
                              ).map(addon => (
                                <button 
                                  key={addon.id} 
                                  className="flex items-center justify-between bg-zinc-800 hover:bg-zinc-700 p-3 rounded-lg transition-colors group border border-white/5"
                                  onClick={() => {
                                    if (movie) onPlay(movie);
                                  }}
                                >
                                  <span className="text-sm font-bold text-zinc-200">{addon.name}</span>
                                  <Play className="w-4 h-4 text-zinc-500 group-hover:text-white fill-current" />
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Stremio Addons Section */}
                          <div className="space-y-4 pt-4 border-t border-white/5">
                            <div className="flex items-center justify-between">
                              <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Addons Stremio:</p>
                              <div className="flex items-center gap-3">
                                {serverOnline !== null && (
                                  <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold ${serverOnline ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                    <div className={`w-1.5 h-1.5 rounded-full ${serverOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                                    {serverOnline ? 'Streaming Server Online' : 'Streaming Server Offline'}
                                  </div>
                                )}
                                {loadingStreams && <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />}
                              </div>
                            </div>

                            {movie.type === 'tv' && (
                              <div className="grid grid-cols-2 gap-3 bg-zinc-900/50 p-3 rounded-lg border border-white/5">
                                <div className="space-y-1">
                                  <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Temporada</label>
                                  <select 
                                    value={selectedSeason}
                                    onChange={(e) => setSelectedSeason(Number(e.target.value))}
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                                  >
                                    {Array.from({ length: movie.seasons || 1 }, (_, i) => i + 1).map(s => (
                                      <option key={s} value={s}>Temporada {s}</option>
                                    ))}
                                  </select>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Episódio</label>
                                  <select 
                                    value={selectedEpisode}
                                    onChange={(e) => setSelectedEpisode(Number(e.target.value))}
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                                  >
                                    {/* Simplified: showing up to 50 episodes if not specified */}
                                    {Array.from({ length: movie.episodes || 50 }, (_, i) => i + 1).map(e => (
                                      <option key={e} value={e}>Episódio {e}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            )}

                            {!loadingStreams && stremioStreams.length > 0 ? (
                              <div className="space-y-4">
                                {stremioStreams.map((addonGroup) => (
                                  <div key={addonGroup.addonName} className="space-y-2">
                                    <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-wider px-1">{addonGroup.addonName}</p>
                                    <div className="grid grid-cols-1 gap-2">
                                      {addonGroup.streams.map((stream, idx) => (
                                        <button 
                                          key={`${addonGroup.addonName}-${idx}`} 
                                          className="flex items-center justify-between bg-zinc-800/80 hover:bg-zinc-700 p-3 rounded-lg transition-all group border border-white/5 hover:border-emerald-500/30"
                                          onClick={() => {
                                            if (movie) {
                                              if (stream.url) {
                                                onPlay(movie, stream.url);
                                              } else if (stream.ytId) {
                                                onPlay(movie, undefined, stream.ytId);
                                              } else if (stream.infoHash) {
                                                if (!serverOnline) {
                                                  alert('O servidor de streaming está offline. Torrents não podem ser reproduzidos sem ele.');
                                                  return;
                                                }
                                                const server = localStorage.getItem('ctv_streaming_server') || 'http://127.0.0.1:11470';
                                                const torrentUrl = `${server}/${stream.infoHash}/${stream.fileIdx || 0}`;
                                                onPlay(movie, torrentUrl);
                                              }
                                            }
                                          }}
                                        >
                                          <div className="flex flex-col items-start pr-4">
                                            <div className="flex items-center gap-2">
                                              <span className="text-xs font-bold text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-1">
                                                {stream.title?.split('\n')[0] || stream.name || `Stream ${idx + 1}`}
                                              </span>
                                            </div>
                                            {stream.title?.includes('\n') && (
                                              <span className="text-[9px] text-zinc-500 line-clamp-1 mt-0.5">
                                                {stream.title.split('\n').slice(1).join(' ')}
                                              </span>
                                            )}
                                          </div>
                                          <Play className="w-3 h-3 text-zinc-500 group-hover:text-emerald-500 transition-colors fill-current" />
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : !loadingStreams && (
                              <div className="text-center py-6 bg-zinc-900/30 rounded-lg border border-dashed border-white/5">
                                <p className="text-xs text-zinc-500">Nenhum stream disponível nos addons instalados.</p>
                                <p className="text-[9px] text-zinc-600 mt-1">Verifique se o addon suporta este conteúdo.</p>
                              </div>
                            )}
                          </div>

                          {/* No options found at all */}
                          {addons.filter(a => a.installed && a.type === 'internal' && a.name !== 'CTV Catálogos' && a.compatibleTitles?.includes(movie.title)).length === 0 && stremioStreams.length === 0 && !loadingStreams && (
                            <div className="text-center py-4 bg-zinc-900/30 rounded-lg border border-dashed border-white/5">
                              <p className="text-sm text-zinc-400">Nenhuma fonte de reprodução disponível.</p>
                              <p className="text-xs text-zinc-500 mt-1">Instale addons compatíveis para assistir.</p>
                            </div>
                          )}
                        </div>

                        {/* Official Platforms */}
                        <div className="pt-4 border-t border-white/5">
                          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-3">Onde Assistir (Oficial):</p>
                          {movie.availability && movie.availability.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2">
                              {movie.availability.map(platform => (
                                <a 
                                  key={platform} 
                                  href={movie.watchLink || '#'} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-between bg-zinc-800/50 hover:bg-zinc-700 p-3 rounded-lg transition-colors group border border-white/5"
                                >
                                  <span className="text-sm font-bold text-zinc-400">{platform}</span>
                                  <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-white" />
                                </a>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-zinc-500 italic">Nenhuma plataforma oficial encontrada.</p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button 
                    onClick={() => onToggleFavorite(movie)}
                    className={`w-full h-12 rounded-xl flex items-center justify-center gap-2 transition-colors border border-white/5 ${isFavorite ? 'bg-red-600/20 text-red-500 border-red-600/50' : 'bg-zinc-800 text-white hover:bg-zinc-700'}`}
                  >
                    <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                    {isFavorite ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
