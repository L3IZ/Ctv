import React from 'react';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onClick }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick(movie)}
      className="flex-none w-40 md:w-48 group cursor-pointer"
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-lg border border-white/5">
        <img 
          src={movie.poster} 
          alt={movie.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
          <div className="flex items-center gap-1 text-yellow-500 mb-1">
            <Star className="w-3 h-3 fill-current" />
            <span className="text-xs font-bold">{movie.imdbRating}</span>
          </div>
          <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">{movie.year} • {movie.type === 'tv' ? 'Série' : 'Filme'}</p>
        </div>
      </div>
      <h3 className="mt-3 text-sm font-bold text-zinc-100 line-clamp-1 group-hover:text-red-500 transition-colors">
        {movie.title}
      </h3>
    </motion.div>
  );
};
