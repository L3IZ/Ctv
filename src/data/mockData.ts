import { Movie, Profile, Addon } from '../types';

export const PROFILES: Profile[] = [
  { id: 1, name: 'Guga', avatar: 'https://picsum.photos/seed/user1/200' },
  { id: 2, name: 'Família', avatar: 'https://picsum.photos/seed/user2/200' },
  { id: 3, name: 'Kids', avatar: 'https://picsum.photos/seed/user3/200' },
];

export const ADDONS: Addon[] = [
  { 
    id: '1', 
    name: 'CTV Catálogos', 
    description: 'Integração oficial com TMDB para catálogos atualizados e trailers.', 
    version: '3.0.0', 
    installed: true,
    type: 'internal',
    compatibleTitles: [] // Catalog only, no playback
  },
  { 
    id: '2', 
    name: 'OpenSubtitles', 
    description: 'Legendas automáticas para todos os filmes.', 
    version: '1.2.0', 
    installed: true,
    type: 'internal',
    compatibleTitles: [] // Utility only
  },
  { 
    id: '3', 
    name: 'YouTube Trailer', 
    description: 'Assista trailers diretamente na plataforma.', 
    version: '1.0.5', 
    installed: true,
    type: 'internal',
    compatibleTitles: [] // Trailer only
  },
  {
    id: '4',
    name: 'MegaStream Pro',
    description: 'Servidor de alta velocidade com filmes e séries em 4K.',
    version: '2.1.0',
    installed: true,
    type: 'internal',
    compatibleTitles: [
      "O Despertar do Amanhã",
      "Interestelar",
      "Duna: Parte Dois",
      "Stranger Things"
    ]
  },
  {
    id: '5',
    name: 'CineAddon',
    description: 'Acesso a clássicos do cinema mundial.',
    version: '1.0.0',
    installed: false,
    type: 'internal',
    compatibleTitles: [
      "De Volta para o Futuro",
      "Pulp Fiction",
      "O Cavaleiro das Trevas"
    ]
  },
  {
    id: 'stremio-torrentio',
    name: 'Torrentio',
    description: 'O addon mais popular do Stremio para filmes e séries via torrent.',
    version: '0.0.14',
    installed: false,
    type: 'stremio',
    manifestUrl: 'https://torrentio.strem.fun/manifest.json'
  },
  {
    id: 'stremio-tmdb',
    name: 'The Movie Database',
    description: 'Catálogo completo da TMDb integrado ao Stremio.',
    version: '1.0.0',
    installed: false,
    type: 'stremio',
    manifestUrl: 'https://94c85131024a-tmdb-addon.baby-beamup.club/manifest.json'
  },
  {
    id: 'stremio-cyberflix',
    name: 'CyberFlix',
    description: 'Catálogos de diversas plataformas de streaming.',
    version: '1.5.0',
    installed: false,
    type: 'stremio',
    manifestUrl: 'https://cyberflix.strem.fun/manifest.json'
  }
];

export const MOVIES: Movie[] = [
  {
    id: 1,
    title: "O Despertar do Amanhã",
    type: 'movie',
    poster: "https://picsum.photos/seed/movie1/400/600",
    banner: "https://picsum.photos/seed/movie1/1280/720",
    genre: ["Ficção Científica", "Ação"],
    rating: "16+",
    imdbRating: 8.5,
    year: 2024,
    duration: "2h 15min",
    description: "Em um futuro distópico, um jovem descobre que o mundo que ele conhece é apenas uma simulação digital controlada por uma inteligência artificial suprema.",
    cast: ["John Doe", "Jane Smith", "Alex Rivera"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Netflix", "Max"]
  },
  {
    id: 2,
    title: "Sombras da Noite",
    type: 'movie',
    poster: "https://picsum.photos/seed/movie2/400/600",
    banner: "https://picsum.photos/seed/movie2/1280/720",
    genre: ["Suspense", "Crime"],
    rating: "18+",
    imdbRating: 7.9,
    year: 2023,
    duration: "1h 50min",
    description: "Um detetive aposentado é forçado a voltar à ativa quando um assassino em série do seu passado ressurge com um novo padrão aterrorizante.",
    cast: ["Robert De Niro", "Al Pacino"],
    director: "Martin Scorsese",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Prime Video"]
  },
  {
    id: 3,
    title: "Caminhos Cruzados",
    type: 'tv',
    poster: "https://picsum.photos/seed/movie3/400/600",
    banner: "https://picsum.photos/seed/movie3/1280/720",
    genre: ["Drama", "Romance"],
    rating: "14+",
    imdbRating: 9.1,
    year: 2024,
    duration: "45min por ep.",
    description: "Três estranhos de diferentes partes do mundo têm suas vidas entrelaçadas por um evento catastrófico que muda o destino da humanidade.",
    cast: ["Emma Stone", "Ryan Gosling"],
    director: "Damien Chazelle",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Disney+", "Apple TV+"],
    seasons: 2,
    episodes: 16
  },
  {
    id: 4,
    title: "De Volta para o Futuro",
    type: 'movie',
    poster: "https://picsum.photos/seed/classic1/400/600",
    banner: "https://picsum.photos/seed/classic1/1280/720",
    genre: ["Aventura", "Comédia"],
    rating: "L",
    imdbRating: 8.5,
    year: 1985,
    duration: "1h 56min",
    description: "Marty McFly, um adolescente de 17 anos, é acidentalmente enviado de volta no tempo de 1985 para 1955 em um DeLorean movido a plutônio.",
    cast: ["Michael J. Fox", "Christopher Lloyd"],
    director: "Robert Zemeckis",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Netflix", "Prime Video"]
  },
  {
    id: 5,
    title: "Pulp Fiction",
    type: 'movie',
    poster: "https://picsum.photos/seed/classic2/400/600",
    banner: "https://picsum.photos/seed/classic2/1280/720",
    genre: ["Crime", "Drama"],
    rating: "18+",
    imdbRating: 8.9,
    year: 1994,
    duration: "2h 34min",
    description: "As vidas de dois assassinos da máfia, um boxeador, a esposa de um gângster e dois bandidos se entrelaçam em quatro histórias de violência e redenção.",
    cast: ["John Travolta", "Samuel L. Jackson", "Uma Thurman"],
    director: "Quentin Tarantino",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Max"]
  },
  {
    id: 6,
    title: "O Cavaleiro das Trevas",
    type: 'movie',
    poster: "https://picsum.photos/seed/movie6/400/600",
    banner: "https://picsum.photos/seed/movie6/1280/720",
    genre: ["Ação", "Crime", "Drama"],
    rating: "12+",
    imdbRating: 9.0,
    year: 2008,
    duration: "2h 32min",
    description: "Quando a ameaça conhecida como o Coringa emerge de seu passado misterioso, ele causa estragos e caos nas pessoas de Gotham.",
    cast: ["Christian Bale", "Heath Ledger"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Max"]
  },
  {
    id: 7,
    title: "Interestelar",
    type: 'movie',
    poster: "https://picsum.photos/seed/movie7/400/600",
    banner: "https://picsum.photos/seed/movie7/1280/720",
    genre: ["Aventura", "Drama", "Ficção Científica"],
    rating: "10+",
    imdbRating: 8.7,
    year: 2014,
    duration: "2h 49min",
    description: "Uma equipe de exploradores viaja através de um buraco de minhoca no espaço na tentativa de garantir a sobrevivência da humanidade.",
    cast: ["Matthew McConaughey", "Anne Hathaway"],
    director: "Christopher Nolan",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Prime Video", "Max"]
  },
  {
    id: 8,
    title: "Duna: Parte Dois",
    type: 'movie',
    poster: "https://picsum.photos/seed/movie8/400/600",
    banner: "https://picsum.photos/seed/movie8/1280/720",
    genre: ["Ação", "Aventura", "Ficção Científica"],
    rating: "14+",
    imdbRating: 8.8,
    year: 2024,
    duration: "2h 46min",
    description: "Paul Atreides se une a Chani e aos Fremen enquanto busca vingança contra os conspiradores que destruíram sua família.",
    cast: ["Timothée Chalamet", "Zendaya"],
    director: "Denis Villeneuve",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Max"]
  },
  {
    id: 9,
    title: "Stranger Things",
    type: 'tv',
    poster: "https://picsum.photos/seed/series1/400/600",
    banner: "https://picsum.photos/seed/series1/1280/720",
    genre: ["Drama", "Fantasia", "Horror"],
    rating: "16+",
    imdbRating: 8.7,
    year: 2016,
    duration: "50min por ep.",
    description: "Quando um jovem desaparece, uma pequena cidade descobre um mistério envolvendo experimentos secretos, forças sobrenaturais aterrorizantes e uma estranha garotinha.",
    cast: ["Millie Bobby Brown", "Finn Wolfhard"],
    director: "The Duffer Brothers",
    trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    availability: ["Netflix"],
    seasons: 4,
    episodes: 34
  }
];
