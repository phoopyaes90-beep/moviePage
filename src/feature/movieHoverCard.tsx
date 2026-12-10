import { useState } from 'react'
import { motion } from 'motion/react'
import { Heart, Play, Star } from 'lucide-react'
import type { MovieItem } from '@/services/movies/types'

interface MovieHoverCardProps {
  movie?: MovieItem | null
  isLiked?: boolean
  onToggleLike?: (id: number) => void
  onSelect?: (movie: MovieItem) => void
  className?: string
}

export function MovieHoverCard({
  movie,
  isLiked = false,
  onToggleLike,
  onSelect,
  className = '',
}: MovieHoverCardProps) {
  const [isHover, setIsHover] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)

  if (!movie) return null

  const imageSrc = !imgFailed && movie.backdrop ? movie.backdrop : movie.poster
  const displayTitle = movie.title
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
  const likeCount = isLiked ? 26 : 25

  return (
    <div
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
      onClick={() => onSelect?.(movie)}
      className={`group relative aspect-video w-full  overflow-hidden bg-zinc-900 cursor-pointer select-none shadow-md ${className}`}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={displayTitle}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="size-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="size-full flex items-center justify-center px-3 text-center text-xs text-white/60">
          {displayTitle}
        </div>
      )}

      {/* Top Left: Favorite Heart + Count */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onToggleLike?.(movie.id)
        }}
        aria-label={`Favorite ${displayTitle}`}
        className="absolute top-2.5 left-2.5 z-20 flex flex-col items-center gap-0.5 text-white/90 hover:text-rose-400 transition"
      >
        <Heart
          size={15}
          className={
            isLiked
              ? 'fill-rose-500 text-rose-500 drop-shadow'
              : 'drop-shadow'
          }
        />
        <span className="text-[10px] font-medium leading-none drop-shadow">
          {likeCount}
        </span>
      </button>

      {/* Top Right: Play Circle Icon */}
      <div className="absolute top-2.5 right-2.5 z-20 size-6 rounded-full border border-white/75 bg-black/35 flex items-center justify-center text-white/90 group-hover:border-white group-hover:bg-black/60 transition">
        <Play size={11} className="fill-current ml-0.5" />
      </div>

      {/* Hover Overlay & Metadata */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isHover ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 z-10 flex flex-col justify-end p-3.5 text-white pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.92) 100%)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: isHover ? 1 : 0,
            y: isHover ? 0 : 12,
          }}
          transition={{ duration: 0.22 }}
          className="space-y-1.5"
        >
          <p className="text-sm font-bold leading-snug line-clamp-1 drop-shadow">
            {displayTitle}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-gray-200 font-medium">
            <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
              <Star size={11} className="fill-amber-300 text-amber-300" />
              <span>IMDb</span>
              <span className="text-white">{movie.rating}</span>
            </span>
            <span className="text-white/45">•</span>
            <span>{movie.duration}</span>
            <span className="text-white/45">•</span>
            <span>{movie.year}</span>
          </div>

          <p className="text-[11px] text-gray-300 line-clamp-1">
            {movie.genres}
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}