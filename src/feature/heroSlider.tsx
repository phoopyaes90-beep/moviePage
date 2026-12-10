import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import type { Swiper as SwiperType } from 'swiper/types'
import { ChevronLeft, ChevronRight, ArrowUpRight, Info, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { MediaTab, MovieItem } from '@/services/movies/types'
import { getHeroTrendingQuery } from '@/services/movies/queries'

import 'swiper/css'
import 'swiper/css/navigation'

const POSTER_BATCH_SIZE = 8

export function HeroSlider() {
  const swiperRef = useRef<SwiperType | null>(null)
  const [activeTab, setActiveTab] = useState<MediaTab>('MOVIES')
  const [movies, setMovies] = useState<MovieItem[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [likedIds, setLikedIds] = useState<number[]>([])
  const [failedBackdropIds, setFailedBackdropIds] = useState<number[]>([])
  const [failedPosterIds, setFailedPosterIds] = useState<number[]>([])

  useEffect(() => {
    const controller = new AbortController()

    async function loadTrending() {
      setIsLoading(true)
      setErrorMessage(null)
      setActiveIndex(0)
      setFailedBackdropIds([])
      setFailedPosterIds([])

      try {
        const items = await getHeroTrendingQuery(
          activeTab,
          'week',
          controller.signal
        )
        if (!controller.signal.aborted) {
          setMovies(items)
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) return
        console.warn('Failed to load trending media:', err)
        setMovies([])
        setErrorMessage(
          'Trending data load မလုပ်နိုင်ပါ။ API token/connection ကို စစ်ကြည့်ပါ။'
        )
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadTrending()

    return () => controller.abort()
  }, [activeTab])

  useEffect(() => {
    if (!isLoading && swiperRef.current && movies.length > 0) {
      swiperRef.current.slideToLoop(0, 0)
      swiperRef.current.autoplay?.start()
    }
  }, [movies, isLoading])

  const currentMovie = movies[activeIndex] ?? movies[0]

  const toggleLike = (id: number) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleBackdropError = (id: number) => {
    setFailedBackdropIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const handlePosterError = (id: number) => {
    setFailedPosterIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  if (isLoading) {
    return (
      <div className="relative w-full h-screen bg-black flex items-center justify-center text-white/70 tracking-[0.25em] text-xs uppercase">
        Loading {activeTab.toLowerCase()}...
      </div>
    )
  }

  if (!currentMovie || movies.length === 0) {
    return (
      <div className="relative w-full h-screen bg-black flex flex-col items-center justify-center gap-4 text-white/80 px-4 text-center">
        <p className="text-sm">{errorMessage ?? 'ပြစရာ ဇာတ်ကား/အစီအစဉ် မရှိပါ။'}</p>
        <div className="flex items-center gap-6 text-[11px] tracking-[0.2em] font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('MOVIES')}
            className={`pb-1 transition ${
              activeTab === 'MOVIES'
                ? 'text-white border-b-2 border-white'
                : 'text-white/45 hover:text-white/80'
            }`}
          >
            MOVIES
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('TV SHOWS')}
            className={`pb-1 transition ${
              activeTab === 'TV SHOWS'
                ? 'text-white border-b-2 border-white'
                : 'text-white/45 hover:text-white/80'
            }`}
          >
            TV SHOWS
          </button>
        </div>
      </div>
    )
  }

  const isLiked = likedIds.includes(currentMovie.id)
  const currentBatch = Math.floor(activeIndex / POSTER_BATCH_SIZE)
  const batchStart = currentBatch * POSTER_BATCH_SIZE
  const visiblePosters = movies.slice(
    batchStart,
    batchStart + POSTER_BATCH_SIZE
  )

  return (
    <div className="relative w-full h-screen group text-white bg-black overflow-hidden">
      <Swiper
        key={`${activeTab}-${movies.length}`}
        modules={[Navigation, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        navigation={{
          prevEl: '.hero-prev',
          nextEl: '.hero-next',
        }}
        autoplay={{
          delay: 4500,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop={movies.length > 1}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        onSwiper={(swiper) => {
          swiperRef.current = swiper
        }}
        style={{ width: '100%', height: '100%' }}
      >
        {movies.map((item) => {
          const showBackdrop =
            Boolean(item.backdrop) && !failedBackdropIds.includes(item.id)

          return (
            <SwiperSlide
              key={`${activeTab}-${item.id}`}
              style={{ width: '100%', height: '100%' }}
            >
              <div className="relative w-full h-full bg-zinc-950">
                {showBackdrop && (
                  <img
                    src={item.backdrop}
                    alt={item.title}
                    onError={() => handleBackdropError(item.id)}
                    className="absolute inset-0 z-[1] w-full h-full object-cover object-center block"
                  />
                )}
                <div
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0.12) 100%)',
                  }}
                />
                <div
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(0deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.2) 35%, rgba(0,0,0,0.25) 100%)',
                  }}
                />
              </div>
            </SwiperSlide>
          )
        })}
      </Swiper>

      {/* Bottom Theme Blend / Shadow Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 md:h-20 bg-gradient-to-t from-background via-background/40 to-transparent transition-colors duration-300"
      />

      {/* Hero Movie Details (Left Aligned) */}
      <div className="absolute inset-0 z-20 flex flex-col justify-center px-10 md:px-24 pb-28 pointer-events-none">
        <div className="max-w-xl pointer-events-auto">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-bold tracking-[0.08em] uppercase leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
            {currentMovie.title}
          </h1>

          {currentMovie.subtitle && (
            <p className="text-xs sm:text-sm md:text-base font-serif tracking-[0.22em] uppercase text-amber-200/90 mt-1.5 font-semibold drop-shadow">
              {currentMovie.subtitle}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3.5 mt-5 text-xs md:text-sm text-gray-200 font-medium">
            <div className="size-9 rounded-full border-2 border-amber-400 flex items-center justify-center font-bold text-xs bg-black/60 backdrop-blur-sm shadow">
              {currentMovie.rating}
            </div>
            <span>{currentMovie.year}</span>
            <span className="text-white/40">•</span>
            <span>{currentMovie.duration}</span>
            <span className="text-white/40">•</span>
            <span>{currentMovie.genres}</span>
          </div>

          <div className="flex items-center gap-4 mt-6">
            <Button
              variant="ghost"
              className="px-0 hover:bg-transparent text-sm md:text-base font-medium text-white hover:text-cyan-300 transition group/btn"
            >
              <span>Start watching</span>
              <ArrowUpRight
                size={17}
                className="ml-1.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
              />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              title="Details"
              className="rounded-full text-white/75 hover:text-white hover:bg-white/10"
            >
              <Info size={18} />
            </Button>

            <div className="flex flex-col items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => toggleLike(currentMovie.id)}
                title="Favorite"
                className="rounded-full size-8 text-white/75 hover:text-rose-500 hover:bg-white/10"
              >
                <Heart
                  size={17}
                  className={isLiked ? 'fill-rose-500 text-rose-500' : ''}
                />
              </Button>
              <span className="text-[10px] text-white/60 leading-none">
                {isLiked ? 26 : 25}
              </span>
            </div>

            {currentMovie.quality && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wider border border-emerald-400/70 text-emerald-300 rounded bg-black/50">
                {currentMovie.quality}
              </span>
            )}
          </div>
        </div>
      </div>

     {/* Navigation Arrows */}
      <div className="absolute inset-0 z-30 flex justify-between items-center px-4 md:px-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          type="button"
          variant="ghost"
          aria-label="Previous slide"
          className="hero-prev pointer-events-auto w-auto h-auto p-0 !bg-transparent hover:!bg-transparent focus:!bg-transparent focus-visible:!bg-transparent active:!bg-transparent border-0 shadow-none ring-0 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-white/75 hover:!text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="!w-10 !h-10" strokeWidth={1.75} />
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-label="Next slide"
          className="hero-next pointer-events-auto w-auto h-auto p-0 !bg-transparent hover:!bg-transparent focus:!bg-transparent focus-visible:!bg-transparent active:!bg-transparent border-0 shadow-none ring-0 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-white/75 hover:!text-white transition-colors cursor-pointer"
        >
          <ChevronRight className="!w-10 !h-10" strokeWidth={1.75} />
        </Button>
      </div>

      {/* Bottom Poster Strip (8 per batch) & MOVIES / TV SHOWS Tabs */}
      <div className="custom-pagination absolute z-30 flex flex-col items-center gap-3 bottom-6 left-0 w-full px-4 pointer-events-none">
        <div className="flex gap-x-3 items-center justify-center py-2 overflow-x-auto max-w-full pointer-events-auto">
          {visiblePosters.map((item, idx) => {
            const actualIndex = batchStart + idx
            const isActive = activeIndex === actualIndex
            const showPoster =
              Boolean(item.poster) && !failedPosterIds.includes(item.id)

            return (
              <div
                key={`${activeTab}-${item.id}`}
                className={`h-[95px] w-[64px] md:h-[108px] md:w-[74px] relative rounded-md overflow-hidden cursor-pointer transition-all duration-300 shrink-0 bg-zinc-900 flex items-center justify-center ${
                  isActive
                    ? 'border-2 border-cyan-400 scale-110 shadow-[0_0_15px_rgba(34,211,238,0.45)] z-10'
                    : 'opacity-70 hover:opacity-100'
                }`}
                onClick={() => swiperRef.current?.slideToLoop(actualIndex)}
              >
                {!isActive && (
                  <div className="absolute z-20 top-0 w-full h-full left-0 bg-black/45 hover:bg-transparent transition" />
                )}

                {showPoster ? (
                  <img
                    src={item.poster}
                    onError={() => handlePosterError(item.id)}
                    className="w-full h-full object-cover"
                    alt={item.title}
                  />
                ) : (
                  <span className="px-1.5 text-[9px] leading-tight text-center text-white/75 font-medium line-clamp-3">
                    {item.title}
                  </span>
                )}
              </div>
            )
          })}
        </div>

        <div className="flex items-center gap-6 text-[11px] tracking-[0.2em] font-semibold pointer-events-auto">
          <button
            type="button"
            onClick={() => setActiveTab('MOVIES')}
            className={`pb-1 transition ${
              activeTab === 'MOVIES'
                ? 'text-white border-b-2 border-white'
                : 'text-white/45 hover:text-white/80'
            }`}
          >
            MOVIES
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('TV SHOWS')}
            className={`pb-1 transition ${
              activeTab === 'TV SHOWS'
                ? 'text-white border-b-2 border-white'
                : 'text-white/45 hover:text-white/80'
            }`}
          >
            TV SHOWS
          </button>
        </div>
      </div>
    </div>
  )
}