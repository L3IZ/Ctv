export interface Movie {
  id: number | string;
  tmdbId?: number;
  title: string;
  type: 'movie' | 'tv';
  poster: string;
  banner: string;
  genre: string[];
  rating: string;
  imdbRating: number;
  year: number;
  duration: string;
  description: string;
  cast: string[];
  director: string;
  trailerUrl: string;
  trailerKey?: string;
  watchLink?: string;
  availability: string[];
  source?: string;
  seasons?: number;
  episodes?: number;
  imdbId?: string;
  streamUrl?: string;
  ytId?: string;
}

export interface Profile {
  id: number;
  name: string;
  avatar: string;
}

export interface StremioStream {
  url?: string;
  ytId?: string;
  infoHash?: string;
  fileIdx?: number;
  title?: string;
  name?: string;
  description?: string;
}

export interface StremioManifest {
  id: string;
  name: string;
  description: string;
  version: string;
  resources: (string | { name: string; types: string[]; idPrefixes?: string[] })[];
  types: string[];
  idPrefixes?: string[];
  catalogs: any[];
  background?: string;
  logo?: string;
}

export interface Addon {
  id: string;
  name: string;
  description: string;
  version: string;
  installed: boolean;
  type: 'internal' | 'stremio';
  manifestUrl?: string;
  manifest?: StremioManifest;
  compatibleTitles?: string[];
}
