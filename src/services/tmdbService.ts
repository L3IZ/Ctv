import { Movie } from '../types';

const API_KEY = process.env.VITE_TMDB_API_KEY || '46eb27e6b1b5c4bb3468ecad690cfbca';
const ACCESS_TOKEN = process.env.VITE_TMDB_ACCESS_TOKEN;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const getImageUrl = (path: string, size: string = 'original') => 
  path ? `${IMAGE_BASE_URL}/${size}${path}` : 'https://picsum.photos/seed/placeholder/800/1200';

export const fetchTMDB = async (endpoint: string, params: Record<string, string> = {}) => {
  const queryParams = new URLSearchParams({
    language: 'pt-BR',
    ...params
  });

  if (!ACCESS_TOKEN) {
    queryParams.append('api_key', API_KEY);
  }
  
  const response = await fetch(`${BASE_URL}${endpoint}?${queryParams}`, {
    headers: ACCESS_TOKEN ? {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json;charset=utf-8'
    } : {}
  });
  
  if (!response.ok) throw new Error('Failed to fetch from TMDB');
  return response.json();
};

export const mapTMDBToMovie = (item: any, type?: 'movie' | 'tv'): Movie => {
  const isMovie = type === 'movie' || !!item.title;
  return {
    id: item.id,
    tmdbId: item.id,
    title: item.title || item.name,
    type: isMovie ? 'movie' : 'tv',
    banner: getImageUrl(item.backdrop_path),
    poster: getImageUrl(item.poster_path, 'w500'),
    genre: [], // Will be populated by details or genres list
    imdbRating: parseFloat(item.vote_average?.toFixed(1)) || 0,
    year: new Date(item.release_date || item.first_air_date || Date.now()).getFullYear(),
    duration: '', // Needs details
    description: item.overview,
    rating: item.adult ? '18+' : 'L',
    cast: [],
    director: '',
    availability: [],
    trailerUrl: '',
    source: 'CTV Catálogos',
  };
};

export const tmdbService = {
  getMoviesByYear: async (year: number) => {
    const data = await fetchTMDB('/discover/movie', { 
      primary_release_year: year.toString(),
      sort_by: 'popularity.desc'
    });
    return data.results.map((m: any) => mapTMDBToMovie(m, 'movie'));
  },
    
  getTrending: async (type: 'all' | 'movie' | 'tv' = 'all') => {
    const data = await fetchTMDB(`/trending/${type}/week`);
    return data.results.map((m: any) => mapTMDBToMovie(m));
  },

  getTop10BR: async (type: 'movie' | 'tv' = 'movie') => {
    const data = await fetchTMDB(`/discover/${type}`, {
      region: 'BR',
      watch_region: 'BR',
      sort_by: 'popularity.desc',
      page: '1'
    });
    return data.results.slice(0, 10).map((m: any) => mapTMDBToMovie(m, type));
  },

  getTop10US: async (type: 'movie' | 'tv' = 'movie') => {
    const data = await fetchTMDB(`/discover/${type}`, {
      region: 'US',
      watch_region: 'US',
      sort_by: 'popularity.desc',
      page: '1'
    });
    return data.results.slice(0, 10).map((m: any) => mapTMDBToMovie(m, type));
  },

  getByGenre: async (genreId: number, type: 'movie' | 'tv' = 'movie') => {
    const data = await fetchTMDB(`/discover/${type}`, {
      with_genres: genreId.toString(),
      sort_by: 'popularity.desc'
    });
    return data.results.map((m: any) => mapTMDBToMovie(m, type));
  },
    
  search: async (query: string) => {
    const data = await fetchTMDB('/search/multi', { query });
    return data.results
      .filter((m: any) => m.media_type === 'movie' || m.media_type === 'tv')
      .map((m: any) => mapTMDBToMovie(m, m.media_type === 'movie' ? 'movie' : 'tv'));
  },
    
  getDetails: async (id: number, type: 'movie' | 'tv'): Promise<Movie> => {
    const data = await fetchTMDB(`/${type}/${id}`, { append_to_response: 'videos,credits,watch/providers,external_ids' });
    const movie = mapTMDBToMovie(data, type);
    
    movie.genre = data.genres?.map((g: any) => g.name) || [];
    movie.duration = type === 'movie' ? `${data.runtime} min` : `${data.number_of_seasons} Temp.`;
    movie.cast = data.credits?.cast?.slice(0, 5).map((c: any) => c.name) || [];
    movie.director = data.credits?.crew?.find((c: any) => c.job === 'Director')?.name || '';
    movie.imdbId = data.imdb_id || data.external_ids?.imdb_id;
    
    const trailer = data.videos?.results?.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');
    if (trailer) {
      movie.trailerUrl = `https://www.youtube.com/watch?v=${trailer.key}`;
      movie.trailerKey = trailer.key;
    }
    
    const watchProviders = data['watch/providers']?.results?.BR;
    if (watchProviders) {
      movie.watchLink = watchProviders.link;
      const providers = watchProviders.flatrate || [];
      movie.availability = providers.map((p: any) => p.provider_name);
    }

    if (type === 'tv') {
      movie.seasons = data.number_of_seasons;
      movie.episodes = data.number_of_episodes;
    }

    return movie;
  },
    
  getPopular: async (type: 'movie' | 'tv' = 'movie') => {
    const data = await fetchTMDB(`/${type}/popular`);
    return data.results.map((m: any) => mapTMDBToMovie(m, type));
  },

  getUpcoming: async () => {
    const data = await fetchTMDB('/movie/upcoming');
    return data.results.map((m: any) => mapTMDBToMovie(m, 'movie'));
  },

  getGenres: async (type: 'movie' | 'tv' = 'movie') => {
    const data = await fetchTMDB(`/genre/${type}/list`);
    return data.genres as { id: number; name: string }[];
  },

  getTopRated: async (type: 'movie' | 'tv' = 'movie') => {
    const data = await fetchTMDB(`/${type}/top_rated`);
    return data.results.map((m: any) => mapTMDBToMovie(m, type));
  },

  getRecommendations: async () => {
    // Using popular as a base for general recommendations
    const data = await fetchTMDB('/movie/popular', { page: '2' });
    return data.results.map((m: any) => mapTMDBToMovie(m, 'movie'));
  },

  getDiscover: async (type: 'movie' | 'tv', page: number = 1, genreId?: string, year?: string) => {
    const params: Record<string, string> = { 
      page: page.toString(),
      sort_by: 'popularity.desc'
    };

    if (genreId && genreId !== 'all') {
      params.with_genres = genreId;
    }

    if (year && year !== 'all') {
      if (type === 'movie') {
        params.primary_release_year = year;
      } else {
        params.first_air_date_year = year;
      }
    }

    const data = await fetchTMDB(`/discover/${type}`, params);
    return {
      results: data.results.map((m: any) => mapTMDBToMovie(m, type)),
      totalPages: data.total_pages,
      totalResults: data.total_results
    };
  },

  getByImdbId: async (imdbId: string): Promise<Movie | null> => {
    try {
      const data = await fetchTMDB(`/find/${imdbId}`, { external_source: 'imdb_id' });
      const result = data.movie_results?.[0] || data.tv_results?.[0];
      if (!result) return null;
      
      const type = data.movie_results?.length > 0 ? 'movie' : 'tv';
      return tmdbService.getDetails(result.id, type as 'movie' | 'tv');
    } catch (error) {
      console.error('Error fetching by IMDB ID:', error);
      return null;
    }
  },
};
