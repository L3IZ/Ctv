/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Bell, 
  Play, 
  Info, 
  Check, 
  LogOut,
  User,
  Settings,
  HelpCircle,
  Filter,
  Star,
  ChevronRight,
  X,
  TrendingUp,
  Calendar as CalendarIcon,
  Search as SearchIcon
} from 'lucide-react';

import { Movie, Profile, Addon } from './types';
import { MOVIES, PROFILES, ADDONS } from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { MovieCard } from './components/MovieCard';
import { MovieDetails } from './components/MovieDetails';
import { AddonsPage } from './components/AddonsPage';
import { IPTVPage } from './components/IPTVPage';
import { MovieRow } from './components/MovieRow';
import { tmdbService } from './services/tmdbService';
import { VideoPlayer } from './components/VideoPlayer';
import { stremioService } from './services/stremioService';

export default function App() {
  const [screen, setScreen] = useState<'login' | 'profiles' | 'home'>('login');
  const [activeTab, setActiveTab] = useState('assistir');
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [playingMovie, setPlayingMovie] = useState<Movie | null>(null);
  
  // Auth & UI States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [autoLogin, setAutoLogin] = useState(false);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState<number | 'all'>('all');
  const [filterGenre, setFilterGenre] = useState<string | 'all'>('all');

  // Content States
  const [trending, setTrending] = useState<Movie[]>([]);
  const [releases2026, setReleases2026] = useState<Movie[]>([]);
  const [top10BR, setTop10BR] = useState<Movie[]>([]);
  const [top10US, setTop10US] = useState<Movie[]>([]);
  const [actionMovies, setActionMovies] = useState<Movie[]>([]);
  const [comedyMovies, setComedyMovies] = useState<Movie[]>([]);
  const [dramaMovies, setDramaMovies] = useState<Movie[]>([]);
  const [horrorMovies, setHorrorMovies] = useState<Movie[]>([]);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [popularTV, setPopularTV] = useState<Movie[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);

  // Paginated Content States
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [allTV, setAllTV] = useState<Movie[]>([]);
  const [moviePage, setMoviePage] = useState(1);
  const [tvPage, setTvPage] = useState(1);
  const [hasMoreMovies, setHasMoreMovies] = useState(true);
  const [hasMoreTV, setHasMoreTV] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [movieGenres, setMovieGenres] = useState<{ id: number; name: string }[]>([]);
  const [tvGenres, setTvGenres] = useState<{ id: number; name: string }[]>([]);

  // Persistence States
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [history, setHistory] = useState<Movie[]>([]);
  const [addons, setAddons] = useState<Addon[]>(ADDONS);

  // View All State
  const [viewAllCategory, setViewAllCategory] = useState<{ title: string; movies: Movie[] } | null>(null);
  const [stremioCatalogs, setStremioCatalogs] = useState<{ addonName: string; catalogName: string; movies: Movie[] }[]>([]);

  useEffect(() => {
    const savedAutoLogin = localStorage.getItem('ctv_auto_login');
    const savedAddons = localStorage.getItem('ctv_addons');

    if (savedAutoLogin === 'true') {
      setMessage('Login feito automaticamente');
      setTimeout(() => {
        setScreen('profiles');
        setMessage('');
      }, 1500);
    }

    if (savedAddons) setAddons(JSON.parse(savedAddons));

    // Initial data fetch
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedProfile) {
      const savedFavorites = localStorage.getItem(`ctv_favorites_${selectedProfile.id}`);
      const savedHistory = localStorage.getItem(`ctv_history_${selectedProfile.id}`);
      
      setFavorites(savedFavorites ? JSON.parse(savedFavorites) : []);
      setHistory(savedHistory ? JSON.parse(savedHistory) : []);
    }
  }, [selectedProfile]);

  useEffect(() => {
    localStorage.setItem('ctv_addons', JSON.stringify(addons));
  }, [addons]);

  useEffect(() => {
    setFilterYear('all');
    setFilterGenre('all');
    setSearchQuery('');
  }, [activeTab]);

  const loadInitialData = async () => {
    try {
      const [
        trendingData, 
        releasesData, 
        brData, 
        usData,
        actionData,
        comedyData,
        dramaData,
        horrorData,
        popularMoviesData,
        popularTVData,
        recommendationsData,
        discoverMovies,
        discoverTV,
        mGenres,
        tGenres
      ] = await Promise.all([
        tmdbService.getTrending(),
        tmdbService.getMoviesByYear(2026),
        tmdbService.getTop10BR(),
        tmdbService.getTop10US(),
        tmdbService.getByGenre(28), // Action
        tmdbService.getByGenre(35), // Comedy
        tmdbService.getByGenre(18), // Drama
        tmdbService.getByGenre(27), // Horror
        tmdbService.getPopular('movie'),
        tmdbService.getPopular('tv'),
        tmdbService.getRecommendations(),
        tmdbService.getDiscover('movie', 1),
        tmdbService.getDiscover('tv', 1),
        tmdbService.getGenres('movie'),
        tmdbService.getGenres('tv')
      ]);
      setTrending(trendingData);
      setReleases2026(releasesData);
      setTop10BR(brData);
      setTop10US(usData);
      setActionMovies(actionData);
      setComedyMovies(comedyData);
      setDramaMovies(dramaData);
      setHorrorMovies(horrorData);
      setPopularMovies(popularMoviesData);
      setPopularTV(popularTVData);
      setRecommendations(recommendationsData);
      setAllMovies(discoverMovies.results);
      setAllTV(discoverTV.results);
      setHasMoreMovies(discoverMovies.totalPages > 1);
      setHasMoreTV(discoverTV.totalPages > 1);
      setMovieGenres(mGenres);
      setTvGenres(tGenres);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery) {
        handleSearch();
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSearch = async () => {
    if (!searchQuery) return;
    setLoading(true);
    try {
      // TMDb Search
      const tmdbResults = await tmdbService.search(searchQuery);
      
      // Stremio Search
      const stremioAddons = addons.filter(a => a.type === 'stremio' && a.installed && a.manifestUrl);
      const stremioResults: Movie[] = [];
      
      for (const addon of stremioAddons) {
        if (addon.manifest?.catalogs) {
          // Find catalogs that support search
          const searchCatalogs = addon.manifest.catalogs.filter(c => 
            c.extra?.some((e: any) => e.name === 'search') || c.id === 'search'
          );
          
          for (const catalog of searchCatalogs) {
            try {
              const metas = await stremioService.getCatalog(addon.manifestUrl!, catalog.type, catalog.id, searchQuery);
              if (metas && metas.length > 0) {
                stremioResults.push(...metas.map(m => stremioService.metaToMovie(m)));
              }
            } catch (error) {
              console.error(`Search error in ${addon.name}:`, error);
            }
          }
        }
      }

      // Deduplicate and merge
      const mergedResults = [...tmdbResults];
      const seenIds = new Set(tmdbResults.map(m => m.imdbId || m.id.toString()));

      for (const movie of stremioResults) {
        const id = movie.imdbId || movie.id.toString();
        if (!seenIds.has(id)) {
          mergedResults.push(movie);
          seenIds.add(id);
        }
      }

      setSearchResults(mergedResults);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (autoLogin) {
      localStorage.setItem('ctv_auto_login', 'true');
    }
    setScreen('profiles');
  };

  const handleGoogleLogin = () => {
    // Simulate Google Login
    setMessage('Conectando com Google...');
    setTimeout(() => {
      if (autoLogin) {
        localStorage.setItem('ctv_auto_login', 'true');
      }
      setScreen('profiles');
      setMessage('');
    }, 1500);
  };

  const handleLogout = () => {
    localStorage.removeItem('ctv_auto_login');
    setScreen('login');
    setSelectedProfile(null);
  };

  const selectProfile = (profile: Profile) => {
    setSelectedProfile(profile);
    setScreen('home');
  };

  const loadStremioCatalogs = useCallback(async () => {
    const stremioAddons = addons.filter(a => a.type === 'stremio' && a.installed && a.manifestUrl);
    const allCatalogs: { addonName: string; catalogName: string; movies: Movie[] }[] = [];

    for (const addon of stremioAddons) {
      let currentManifest = addon.manifest;
      
      // If manifest is missing, fetch it
      if (!currentManifest && addon.manifestUrl) {
        try {
          currentManifest = await stremioService.fetchManifest(addon.manifestUrl);
          // Update addons state with the fetched manifest
          setAddons(prev => prev.map(a => a.id === addon.id ? { ...a, manifest: currentManifest } : a));
        } catch (error) {
          console.error(`Error fetching manifest for ${addon.name}:`, error);
          continue;
        }
      }

      if (currentManifest?.catalogs) {
        // Only load the first 2 catalogs per addon to avoid overloading
        for (const catalog of (currentManifest.catalogs || []).slice(0, 2)) {
          try {
            const metas = await stremioService.getCatalog(addon.manifestUrl!, catalog.type, catalog.id);
            if (metas && metas.length > 0) {
              const movies = metas.map(m => stremioService.metaToMovie(m));
              allCatalogs.push({
                addonName: addon.name,
                catalogName: catalog.name || catalog.id,
                movies
              });
            }
          } catch (error) {
            console.error(`Error loading catalog ${catalog.id} from ${addon.name}:`, error);
          }
        }
      }
    }
    setStremioCatalogs(allCatalogs);
  }, [addons]);

  useEffect(() => {
    if (screen === 'home') {
      loadStremioCatalogs();
    }
  }, [screen, loadStremioCatalogs]);

  const handleMovieClick = async (movie: Movie) => {
    if (movie.imdbId && !movie.tmdbId) {
      // Try to get TMDb details if we only have IMDB ID (from Stremio catalog)
      const fullMovie = await tmdbService.getByImdbId(movie.imdbId);
      if (fullMovie) {
        setSelectedMovie(fullMovie);
      } else {
        setSelectedMovie(movie);
      }
    } else {
      setSelectedMovie(movie);
    }
    
    if (selectedProfile) {
      // Add to history
      const newHistory = [movie, ...history.filter(m => m.id !== movie.id)].slice(0, 20);
      setHistory(newHistory);
      localStorage.setItem(`ctv_history_${selectedProfile.id}`, JSON.stringify(newHistory));
    }
  };

  const handlePlay = (movie: Movie, streamUrl?: string, ytId?: string) => {
    setPlayingMovie({ ...movie, streamUrl, ytId });
    setSelectedMovie(null);
  };

  const loadMoreContent = useCallback(async () => {
    if (loadingMore || (activeTab === 'filmes' && !hasMoreMovies) || (activeTab === 'series' && !hasMoreTV)) return;
    
    setLoadingMore(true);
    try {
      if (activeTab === 'filmes') {
        const nextPage = moviePage + 1;
        const data = await tmdbService.getDiscover('movie', nextPage, filterGenre !== 'all' ? filterGenre : undefined, filterYear !== 'all' ? filterYear.toString() : undefined);
        setAllMovies(prev => [...prev, ...data.results]);
        setMoviePage(nextPage);
        setHasMoreMovies(nextPage < data.totalPages);
      } else if (activeTab === 'series') {
        const nextPage = tvPage + 1;
        const data = await tmdbService.getDiscover('tv', nextPage, filterGenre !== 'all' ? filterGenre : undefined, filterYear !== 'all' ? filterYear.toString() : undefined);
        setAllTV(prev => [...prev, ...data.results]);
        setTvPage(nextPage);
        setHasMoreTV(nextPage < data.totalPages);
      }
    } catch (error) {
      console.error('Error loading more content:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [activeTab, moviePage, tvPage, hasMoreMovies, hasMoreTV, loadingMore, filterGenre, filterYear]);

  // Refetch when filters change in 'filmes' or 'series' tabs
  useEffect(() => {
    if (activeTab === 'filmes' || activeTab === 'series') {
      const refetch = async () => {
        setLoadingMore(true);
        try {
          if (activeTab === 'filmes') {
            const data = await tmdbService.getDiscover('movie', 1, filterGenre !== 'all' ? filterGenre : undefined, filterYear !== 'all' ? filterYear.toString() : undefined);
            setAllMovies(data.results);
            setMoviePage(1);
            setHasMoreMovies(data.totalPages > 1);
          } else {
            const data = await tmdbService.getDiscover('tv', 1, filterGenre !== 'all' ? filterGenre : undefined, filterYear !== 'all' ? filterYear.toString() : undefined);
            setAllTV(data.results);
            setTvPage(1);
            setHasMoreTV(data.totalPages > 1);
          }
        } catch (error) {
          console.error('Error refetching with filters:', error);
        } finally {
          setLoadingMore(false);
        }
      };
      refetch();
    }
  }, [filterGenre, filterYear, activeTab]);

  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        loadMoreContent();
      }
    });
    if (node) observer.current.observe(node);
  }, [loadingMore, loadMoreContent]);

  // Filtering Logic
  const filteredMovies = useMemo(() => {
    if (activeTab === 'favoritos') {
      return favorites.filter(movie => {
        const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesYear = filterYear === 'all' || movie.year === filterYear;
        const matchesGenre = filterGenre === 'all' || movie.genre.includes(filterGenre);
        return matchesSearch && matchesYear && matchesGenre;
      });
    }
    if (activeTab === 'historico') {
      return history.filter(movie => {
        const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesYear = filterYear === 'all' || movie.year === filterYear;
        const matchesGenre = filterGenre === 'all' || movie.genre.includes(filterGenre);
        return matchesSearch && matchesYear && matchesGenre;
      });
    }

    const baseMovies = activeTab === 'filmes' ? allMovies : activeTab === 'series' ? allTV : MOVIES;
    
    return baseMovies.filter(movie => {
      const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesYear = filterYear === 'all' || movie.year === filterYear;
      const matchesGenre = filterGenre === 'all' || movie.genre.includes(filterGenre);
      const matchesTab = 
        activeTab === 'assistir' || 
        (activeTab === 'filmes' && movie.type === 'movie') || 
        (activeTab === 'series' && movie.type === 'tv');

      return matchesSearch && matchesYear && matchesGenre && matchesTab;
    });
  }, [searchQuery, filterYear, filterGenre, activeTab, favorites, history, allMovies, allTV]);

  const genres = useMemo(() => Array.from(new Set(MOVIES.flatMap(m => m.genre))), []);
  const years = useMemo(() => Array.from(new Set(MOVIES.map(m => m.year))).sort((a, b) => b - a), []);

  const featuredMovie = useMemo(() => {
    if (trending.length > 0) return trending[0];
    return MOVIES[0];
  }, [trending]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-red-600 selection:text-white">
      <AnimatePresence mode="wait">
        
        {/* Login Screen */}
        {screen === 'login' && (
          <motion.div 
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden"
          >
            <div className="absolute inset-0 z-0">
              <img 
                src="https://picsum.photos/seed/bg/1920/1080?blur=5" 
                alt="Background" 
                className="w-full h-full object-cover opacity-50"
              />
              <div className="absolute inset-0 bg-black/60" />
            </div>

            <div className="relative z-10 w-full max-w-md bg-black/75 p-8 md:p-16 rounded-3xl shadow-2xl backdrop-blur-xl border border-white/5">
              <h1 className="text-red-600 text-4xl font-black mb-8 tracking-tighter text-center">CTV WIDNDO</h1>
              
              {message && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-green-600/20 border border-green-600/50 text-green-400 p-3 rounded mb-6 text-center text-sm"
                >
                  {message}
                </motion.div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <input 
                  type="email" 
                  placeholder="Email ou número de telefone"
                  required
                  className="w-full bg-zinc-800/50 border border-white/5 rounded-xl p-4 text-white focus:ring-2 focus:ring-red-600 transition-all outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input 
                  type="password" 
                  placeholder="Senha"
                  required
                  className="w-full bg-zinc-800/50 border border-white/5 rounded-xl p-4 text-white focus:ring-2 focus:ring-red-600 transition-all outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all mt-4 shadow-lg shadow-red-600/20"
                >
                  Entrar
                </button>

                <div className="flex items-center justify-between text-sm text-gray-400 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        className="peer sr-only"
                        checked={autoLogin}
                        onChange={(e) => setAutoLogin(e.target.checked)}
                      />
                      <div className="w-5 h-5 border border-gray-500 rounded bg-transparent peer-checked:bg-red-600 peer-checked:border-red-600 transition-colors flex items-center justify-center">
                        {autoLogin && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                    <span className="group-hover:text-gray-300">Entrar automaticamente</span>
                  </label>
                  <span className="hover:underline cursor-pointer">Precisa de ajuda?</span>
                </div>
              </form>

              <div className="mt-12 space-y-4">
                <button 
                  onClick={handleGoogleLogin}
                  className="w-full flex items-center justify-center gap-3 bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                  <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                  Entrar com Google
                </button>
                <div className="text-gray-400 text-sm text-center">
                  Novo por aqui? <span className="text-white hover:underline cursor-pointer font-bold">Assine agora.</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Profiles Screen */}
        {screen === 'profiles' && (
          <motion.div 
            key="profiles"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="min-h-screen flex flex-col items-center justify-center bg-zinc-950"
          >
            <h1 className="text-3xl md:text-5xl text-white mb-12 font-black tracking-tight">Quem está assistindo?</h1>
            <div className="flex flex-wrap justify-center gap-6 md:gap-10">
              {PROFILES.map((profile) => (
                <div 
                  key={profile.id} 
                  className="group flex flex-col items-center gap-4 cursor-pointer"
                  onClick={() => selectProfile(profile)}
                >
                  <div className="relative w-24 h-24 md:w-40 md:h-40 rounded-2xl overflow-hidden border-4 border-transparent group-hover:border-red-600 group-hover:scale-105 transition-all shadow-2xl">
                    <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-zinc-500 group-hover:text-white text-lg md:text-xl font-bold transition-colors">{profile.name}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Home Screen */}
        {screen === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex min-h-screen"
          >
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />

            <main className="flex-1 ml-20 md:ml-64 pb-20">
              
              {/* Header / Search */}
              <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md px-6 md:px-12 py-6 flex items-center justify-between">
                <div className="flex-1 max-w-2xl relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within:text-red-600 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Busque por filmes, séries, atores..."
                    className="w-full bg-zinc-900 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-white focus:ring-2 focus:ring-red-600 transition-all outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-6 ml-6">
                  <div className="hidden md:flex items-center gap-2">
                    <img src={selectedProfile?.avatar} alt="Profile" className="w-8 h-8 rounded-lg" />
                    <span className="text-sm font-bold text-zinc-300">{selectedProfile?.name}</span>
                  </div>
                  <button className="relative">
                    <Bell className="w-6 h-6 text-zinc-400" />
                    <span className="absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full border-2 border-zinc-950" />
                  </button>
                </div>
              </header>

              <AnimatePresence mode="wait">
                {viewAllCategory ? (
                  <motion.div 
                    key="view-all" 
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, x: -20 }}
                    className="px-6 md:px-12 py-6"
                  >
                    <div className="flex items-center gap-4 mb-8">
                      <button 
                        onClick={() => setViewAllCategory(null)}
                        className="p-2 hover:bg-zinc-900 rounded-full transition-colors"
                      >
                        <X className="w-6 h-6" />
                      </button>
                      <h2 className="text-3xl font-black">{viewAllCategory.title}</h2>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                      {viewAllCategory.movies.map(movie => (
                        <MovieCard key={movie.id} movie={movie} onClick={handleMovieClick} />
                      ))}
                    </div>
                  </motion.div>
                ) : searchQuery && searchResults.length > 0 ? (
                  <motion.div key="search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 md:px-12">
                    <h2 className="text-2xl font-black mb-8 flex items-center gap-2">
                      <SearchIcon className="text-red-600" /> Resultados para "{searchQuery}"
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                      {searchResults
                        .filter(movie => {
                          if (activeTab === 'filmes') return movie.type === 'movie';
                          if (activeTab === 'series') return movie.type === 'tv';
                          return true;
                        })
                        .map(movie => <MovieCard key={movie.id} movie={movie} onClick={handleMovieClick} />)}
                    </div>
                  </motion.div>
                ) : activeTab === 'assistir' ? (
                  <motion.div key="assistir" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {/* Banner */}
                    <div className="px-6 md:px-12 mb-12">
                      <div className="relative h-[400px] md:h-[500px] rounded-3xl overflow-hidden group">
                        <img src={featuredMovie.banner} alt="Featured" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full max-w-2xl">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">Destaque</span>
                            <div className="flex items-center gap-1 text-yellow-500 font-bold text-sm">
                              <Star className="w-4 h-4 fill-current" />
                              <span>{featuredMovie.imdbRating}</span>
                            </div>
                          </div>
                          <h2 className="text-4xl md:text-6xl font-black mb-4 leading-tight">{featuredMovie.title}</h2>
                          <p className="text-zinc-400 mb-8 line-clamp-2 text-sm md:text-base">{featuredMovie.description}</p>
                          <div className="flex gap-4">
                            <button 
                              onClick={() => handleMovieClick(featuredMovie)}
                              className="bg-white text-black font-bold px-8 py-3 rounded-xl flex items-center gap-2 hover:bg-zinc-200 transition-colors"
                            >
                              <Play className="w-5 h-5 fill-current" /> Assistir Agora
                            </button>
                            <button 
                              onClick={() => setSelectedMovie(featuredMovie)}
                              className="bg-zinc-800/80 backdrop-blur-sm text-white font-bold px-8 py-3 rounded-xl flex items-center gap-2 hover:bg-zinc-700 transition-colors border border-white/5"
                            >
                              <Info className="w-5 h-5" /> Detalhes
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Content Rows */}
                    <div className="space-y-12 pb-20">
                      <MovieRow 
                        title="Top 10 Brasil Hoje" 
                        movies={top10BR} 
                        onMovieClick={handleMovieClick}
                        showRankings
                        onViewMore={() => setViewAllCategory({ title: "Top 10 Brasil Hoje", movies: top10BR })}
                      />

                      <MovieRow 
                        title="Top 10 EUA Hoje" 
                        movies={top10US} 
                        onMovieClick={handleMovieClick}
                        showRankings
                        onViewMore={() => setViewAllCategory({ title: "Top 10 EUA Hoje", movies: top10US })}
                      />

                      <MovieRow 
                        title="Em Alta" 
                        movies={trending} 
                        onMovieClick={handleMovieClick}
                        icon={<TrendingUp className="text-red-600" />}
                        onViewMore={() => setViewAllCategory({ title: "Em Alta", movies: trending })}
                      />

                      <MovieRow 
                        title="Lançamentos 2026" 
                        movies={releases2026} 
                        onMovieClick={handleMovieClick}
                        icon={<CalendarIcon className="text-red-600" />}
                        onViewMore={() => setViewAllCategory({ title: "Lançamentos 2026", movies: releases2026 })}
                      />

                      <MovieRow 
                        title="Filmes Populares" 
                        movies={popularMovies} 
                        onMovieClick={handleMovieClick}
                        onViewMore={() => setViewAllCategory({ title: "Filmes Populares", movies: popularMovies })}
                      />

                      <MovieRow 
                        title="Séries Populares" 
                        movies={popularTV} 
                        onMovieClick={handleMovieClick}
                        onViewMore={() => setViewAllCategory({ title: "Séries Populares", movies: popularTV })}
                      />

                      <MovieRow 
                        title="Ação" 
                        movies={actionMovies} 
                        onMovieClick={handleMovieClick}
                        onViewMore={() => setViewAllCategory({ title: "Ação", movies: actionMovies })}
                      />

                      <MovieRow 
                        title="Comédia" 
                        movies={comedyMovies} 
                        onMovieClick={handleMovieClick}
                        onViewMore={() => setViewAllCategory({ title: "Comédia", movies: comedyMovies })}
                      />

                      <MovieRow 
                        title="Drama" 
                        movies={dramaMovies} 
                        onMovieClick={handleMovieClick}
                        onViewMore={() => setViewAllCategory({ title: "Drama", movies: dramaMovies })}
                      />

                      <MovieRow 
                        title="Terror" 
                        movies={horrorMovies} 
                        onMovieClick={handleMovieClick}
                        onViewMore={() => setViewAllCategory({ title: "Terror", movies: horrorMovies })}
                      />

                      <MovieRow 
                        title="Recomendado para você" 
                        movies={recommendations} 
                        onMovieClick={handleMovieClick}
                        icon={<Star className="text-red-600" />}
                        onViewMore={() => setViewAllCategory({ title: "Recomendado para você", movies: recommendations })}
                      />

                      {stremioCatalogs.map((cat, i) => (
                        <MovieRow 
                          key={`${cat.addonName}-${cat.catalogName}-${i}`}
                          title={`${cat.catalogName} (${cat.addonName})`}
                          movies={cat.movies}
                          onMovieClick={handleMovieClick}
                          onViewMore={() => setViewAllCategory({ title: `${cat.catalogName} (${cat.addonName})`, movies: cat.movies })}
                        />
                      ))}
                    </div>
                  </motion.div>
                ) : (activeTab === 'filmes' || activeTab === 'series') ? (
                  <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-6 md:px-12 py-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      <div>
                        <h2 className="text-4xl font-black capitalize mb-4">{activeTab}</h2>
                        <p className="text-zinc-500">Explore o catálogo completo de {activeTab === 'filmes' ? 'filmes' : 'séries'} da TMDb.</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 bg-zinc-900 border border-white/5 rounded-xl px-4 py-2">
                          <Filter className="w-4 h-4 text-zinc-500" />
                          <select 
                            className="bg-transparent text-sm outline-none cursor-pointer"
                            value={filterGenre}
                            onChange={(e) => setFilterGenre(e.target.value)}
                          >
                            <option value="all">Todos os Gêneros</option>
                            {(activeTab === 'filmes' ? movieGenres : tvGenres).map(g => (
                              <option key={g.id} value={g.id.toString()}>{g.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2 bg-zinc-900 border border-white/5 rounded-xl px-4 py-2">
                          <CalendarIcon className="w-4 h-4 text-zinc-500" />
                          <select 
                            className="bg-transparent text-sm outline-none cursor-pointer"
                            value={filterYear}
                            onChange={(e) => setFilterYear(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
                          >
                            <option value="all">Todos os Anos</option>
                            {Array.from({ length: 30 }, (_, i) => 2026 - i).map(year => (
                              <option key={year} value={year}>{year}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                      {(activeTab === 'filmes' ? allMovies : allTV).map((movie, index, array) => (
                        <div 
                          key={`${movie.id}-${index}`} 
                          ref={index === array.length - 1 ? lastElementRef : null}
                        >
                          <MovieCard movie={movie} onClick={handleMovieClick} />
                        </div>
                      ))}
                    </div>

                    {loadingMore && (
                      <div className="mt-12 flex justify-center">
                        <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}

                    {((activeTab === 'filmes' && !hasMoreMovies) || (activeTab === 'series' && !hasMoreTV)) && (
                      <div className="mt-12 text-center text-zinc-500">
                        Você chegou ao fim do catálogo.
                      </div>
                    )}
                  </motion.div>
                ) : (activeTab === 'favoritos' || activeTab === 'historico') ? (
                  <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-6 md:px-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      <h2 className="text-4xl font-black capitalize">{activeTab}</h2>

                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 bg-zinc-900 border border-white/5 rounded-xl px-4 py-2">
                          <Filter className="w-4 h-4 text-zinc-500" />
                          <select 
                            className="bg-transparent text-sm outline-none cursor-pointer"
                            value={filterGenre}
                            onChange={(e) => setFilterGenre(e.target.value)}
                          >
                            <option value="all">Todos os Gêneros</option>
                            {/* Combine movie and tv genres for these tabs */}
                            {Array.from(new Map([...movieGenres, ...tvGenres].map(g => [g.id, g])).values()).map(g => (
                              <option key={g.id} value={g.name}>{g.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2 bg-zinc-900 border border-white/5 rounded-xl px-4 py-2">
                          <CalendarIcon className="w-4 h-4 text-zinc-500" />
                          <select 
                            className="bg-transparent text-sm outline-none cursor-pointer"
                            value={filterYear}
                            onChange={(e) => setFilterYear(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
                          >
                            <option value="all">Todos os Anos</option>
                            {Array.from({ length: 30 }, (_, i) => 2026 - i).map(year => (
                              <option key={year} value={year}>{year}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                      {filteredMovies.map(movie => <MovieCard key={movie.id} movie={movie} onClick={handleMovieClick} />)}
                    </div>

                    {filteredMovies.length === 0 && (
                      <div className="mt-20 text-center">
                        <p className="text-zinc-500 text-lg">Nenhum conteúdo encontrado.</p>
                      </div>
                    )}
                  </motion.div>
                ) : null}

                {activeTab === 'iptv' && <IPTVPage />}
                {activeTab === 'addons' && <AddonsPage addons={addons} setAddons={setAddons} />}
                
                {activeTab === 'conta' && (
                  <motion.div key="conta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-6 md:p-12">
                    <div className="flex items-center gap-6 mb-12">
                      <img src={selectedProfile?.avatar} alt={selectedProfile?.name} className="w-24 h-24 rounded-2xl border-4 border-red-600 shadow-xl" />
                      <div>
                        <h2 className="text-4xl font-black">{selectedProfile?.name}</h2>
                        <p className="text-zinc-500">Membro Premium CTV Widndo</p>
                      </div>
                    </div>

                    <div className="space-y-12">
                      <MovieRow 
                        title="Recomendações para Você" 
                        movies={trending.slice(10)} 
                        onMovieClick={handleMovieClick}
                      />
                      
                      <MovieRow 
                        title="Seu Histórico" 
                        movies={history} 
                        onMovieClick={handleMovieClick}
                      />

                      <MovieRow 
                        title="Favoritos" 
                        movies={favorites} 
                        onMovieClick={handleMovieClick}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            <MovieDetails 
              movie={selectedMovie} 
              onClose={() => setSelectedMovie(null)} 
              isFavorite={selectedMovie ? favorites.some(m => m.id === selectedMovie.id) : false}
              onToggleFavorite={(movie) => {
                if (!selectedProfile) return;
                const isFav = favorites.some(m => m.id === movie.id);
                const newFavorites = isFav
                  ? favorites.filter(m => m.id !== movie.id)
                  : [...favorites, movie];
                setFavorites(newFavorites);
                localStorage.setItem(`ctv_favorites_${selectedProfile.id}`, JSON.stringify(newFavorites));
              }}
              addons={addons}
              onPlay={handlePlay}
            />

            {playingMovie && (
              <VideoPlayer 
                movie={playingMovie} 
                onClose={() => setPlayingMovie(null)}
                isSeries={playingMovie.type === 'tv'}
                onNextEpisode={() => {
                  setPlayingMovie(null);
                  setTimeout(() => setPlayingMovie(playingMovie), 100);
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3f3f46; }
      `}</style>
    </div>
  );
}
