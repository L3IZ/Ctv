import { StremioManifest, StremioStream, Movie } from '../types';

export const stremioService = {
  metaToMovie(meta: any): Movie {
    return {
      id: meta.id,
      tmdbId: undefined,
      title: meta.name,
      type: meta.type === 'series' ? 'tv' : 'movie',
      poster: meta.poster || `https://picsum.photos/seed/${meta.id}/500/750`,
      banner: meta.background || meta.poster || `https://picsum.photos/seed/${meta.id}/1920/1080`,
      genre: meta.genres || [],
      rating: 'N/A',
      imdbRating: parseFloat(meta.imdbRating) || 0,
      year: parseInt(meta.year) || 0,
      duration: meta.runtime || 'N/A',
      description: meta.description || '',
      cast: meta.cast || [],
      director: Array.isArray(meta.director) ? meta.director.join(', ') : (meta.director || ''),
      trailerUrl: '',
      imdbId: meta.id,
      availability: ['Stremio']
    };
  },

  async fetchManifest(url: string): Promise<StremioManifest> {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch manifest');
    return response.json();
  },

  async getStreams(manifestUrl: string, type: 'movie' | 'series', id: string): Promise<StremioStream[]> {
    const baseUrl = manifestUrl.replace('/manifest.json', '');
    const streamUrl = `${baseUrl}/stream/${type}/${id}.json`;
    
    try {
      const response = await fetch(streamUrl);
      if (!response.ok) return [];
      const data = await response.json();
      return (data.streams || []).map((s: any) => ({
        ...s,
        ytId: s.ytId || s.yt_id,
        infoHash: s.infoHash || s.info_hash,
        fileIdx: s.fileIdx !== undefined ? s.fileIdx : s.file_index
      }));
    } catch (error) {
      console.error('Error fetching Stremio streams:', error);
      return [];
    }
  },

  async getCatalog(manifestUrl: string, type: string, id: string, searchQuery?: string): Promise<any[]> {
    const baseUrl = manifestUrl.replace('/manifest.json', '');
    const catalogUrl = searchQuery 
      ? `${baseUrl}/catalog/${type}/${id}/search=${encodeURIComponent(searchQuery)}.json`
      : `${baseUrl}/catalog/${type}/${id}.json`;
    
    try {
      const response = await fetch(catalogUrl);
      if (!response.ok) return [];
      const data = await response.json();
      return data.metas || [];
    } catch (error) {
      console.error('Error fetching Stremio catalog:', error);
      return [];
    }
  }
};
