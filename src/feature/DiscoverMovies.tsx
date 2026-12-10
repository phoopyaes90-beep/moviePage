import { useEffect, useState } from 'react'
import axios from 'axios'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MovieHoverCard } from './movieHoverCard'
import { fetchDiscoverMovies } from '@/services/movies/queries'
import type { MovieItem } from '@/services/movies/types'

const CARDS_PER_PAGE = 10
const TOTAL_PAGES = 5

interface DiscoverMoviesSectionProps {
  title?: string
  sortBy?: string
  onSelectMovie?: (movie: MovieItem) => void
}

export function DiscoverMoviesSection({
  title = 'FEATURED MOVIES',
  sortBy = 'popularity.desc',
  onSelectMovie,
}: DiscoverMoviesSectionProps) {
  const [page, setPage] = useState<number>(1)
  const [movies, setMovies] = useState<MovieItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [likedIds, setLikedIds] = useState<number[]>([])

  useEffect(() => {
    const controller = new AbortController()

    async function loadMovies() {
      setIsLoading(true)
      try {
        const items = await fetchDiscoverMovies(
          { page, sortBy },
          controller.signal
        )
        if (!controller.signal.aborted) {
          const validItems = Array.isArray(items)
            ? items.filter((item): item is MovieItem => Boolean(item))
            : []
          setMovies(validItems.slice(0, CARDS_PER_PAGE))
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) return
        console.warn('Failed to load discover movies:', err)
        if (!controller.signal.aborted) {
          setMovies([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadMovies()

    return () => controller.abort()
  }, [page, sortBy])

  const toggleLike = (id: number) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > TOTAL_PAGES || nextPage === page) return
    setPage(nextPage)
  }

  return (
    <section className="w-full bg-background text-foreground px-6 md:px-14 py-8 transition-colors duration-300">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xs md:text-sm font-bold tracking-[0.18em] uppercase text-foreground/95">
          {title}
        </h2>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={page === 1 || isLoading}
            aria-label="Previous page"
            className="size-7 rounded-full flex items-center justify-center text-foreground/75 hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition"
          >
            <ChevronLeft size={23} />
          </button>
          <button
            type="button"
            onClick={() => goToPage(page + 1)}
            disabled={page === TOTAL_PAGES || isLoading}
            aria-label="Next page"
            className="size-7 rounded-full flex items-center justify-center text-foreground/75 hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none transition"
          >
            <ChevronRight size={23} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {Array.from({ length: CARDS_PER_PAGE }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-video w-full rounded-md bg-muted animate-pulse"
            />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <p className="text-xs text-muted-foreground py-6">
          ပြစရာ ဇာတ်ကားစာရင်း မရှိပါ။
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {movies.map((movie) => (
            <MovieHoverCard
              key={movie.id}
              movie={movie}
              isLiked={likedIds.includes(movie.id)}
              onToggleLike={toggleLike}
              onSelect={onSelectMovie}
            />
          ))}
        </div>
      )}
    </section>
  )
}