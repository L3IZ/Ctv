import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '../types';
import { MovieCard } from './MovieCard';

interface MovieRowProps {
  title: string;
  movies: Movie[];
  onMovieClick: (movie: Movie) => void;
  icon?: React.ReactNode;
  showRankings?: boolean;
  onViewMore?: () => void;
}

export const MovieRow: React.FC<MovieRowProps> = ({ title, movies, onMovieClick, icon, showRankings, onViewMore }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - (clientWidth * 0.8) : scrollLeft + (clientWidth * 0.8);
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    if (rowRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setShowLeftArrow(scrollLeft > 10);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!rowRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - rowRef.current.offsetLeft);
    setScrollLeft(rowRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !rowRef.current) return;
    e.preventDefault();
    const x = e.pageX - rowRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    rowRef.current.scrollLeft = scrollLeft - walk;
  };

  if (movies.length === 0) return null;

  return (
    <section className="px-6 md:px-12 group/row relative mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl md:text-2xl font-black flex items-center gap-2 text-zinc-100">
          {icon} {title}
        </h3>
        {onViewMore && (
          <button 
            onClick={onViewMore}
            className="text-zinc-500 hover:text-red-600 text-sm font-bold flex items-center gap-1 transition-colors group/more"
          >
            Ver mais <ChevronRight className="w-4 h-4 group-hover/more:translate-x-1 transition-transform" />
          </button>
        )}
      </div>
      
      <div className="relative group/arrows">
        {/* Left Arrow */}
        {showLeftArrow && (
          <button 
            onClick={() => scroll('left')}
            className="absolute left-0 top-0 bottom-0 z-30 w-10 md:w-14 bg-black/50 hover:bg-black/70 transition-all flex items-center justify-center backdrop-blur-md rounded-r-lg border-r border-white/10"
            aria-label="Scroll Left"
          >
            <ChevronLeft className="w-6 h-6 md:w-10 md:h-10 text-white" />
          </button>
        )}

        <div 
          ref={rowRef}
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          className={`flex gap-3 md:gap-4 overflow-x-auto no-scrollbar pb-4 scroll-smooth ${isDragging ? 'cursor-grabbing select-none scroll-auto' : 'cursor-pointer'}`}
        >
          {movies.map((movie, index) => (
            <div key={movie.id} className="relative flex-none">
              {showRankings && (
                <div className="absolute -left-4 bottom-0 z-10 select-none pointer-events-none">
                  <span className="text-[80px] md:text-[120px] font-black leading-none text-zinc-950 stroke-zinc-700 stroke-2" 
                        style={{ WebkitTextStroke: '2px #3f3f46', color: '#09090b' }}>
                    {index + 1}
                  </span>
                </div>
              )}
              <div className={showRankings ? 'ml-8 md:ml-12' : ''}>
                <MovieCard movie={movie} onClick={onMovieClick} />
              </div>
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        {showRightArrow && (
          <button 
            onClick={() => scroll('right')}
            className="absolute right-0 top-0 bottom-0 z-30 w-10 md:w-14 bg-black/50 hover:bg-black/70 transition-all flex items-center justify-center backdrop-blur-md rounded-l-lg border-l border-white/10"
            aria-label="Scroll Right"
          >
            <ChevronRight className="w-6 h-6 md:w-10 md:h-10 text-white" />
          </button>
        )}
      </div>
    </section>
  );
};
