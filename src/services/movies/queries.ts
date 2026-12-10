import axios from 'axios'
import { z } from 'zod'
import {
  buildTmdbAuthParams,
  getDiscoverMoviesApi,
  getDiscoverTvShowsApi,
  TMDB_BACKDROP_URL,
  TMDB_POSTER_URL,
  tmdbClient,
  type DiscoverMoviesParams,
} from '@/services/api/index'
import {
  movieItemSchema,
  tmdbTrendingMoviesResponseSchema,
  type MediaTab,
  type MovieItem,
  type TmdbTrendingMovie,
  type TrendingTimeWindow,
} from '@/services/movies/types'

const GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
}

function toTmdbImageUrl(
  path: string | null | undefined,
  variant: 'backdrop' | 'poster'
): string | null {
  if (!path) return null
  const rawBase = variant === 'backdrop' ? TMDB_BACKDROP_URL : TMDB_POSTER_URL
  const base = rawBase.replace(/\/+$/, '')
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${base}${cleanPath}`
}

function mapGenreIds(genreIds: number[]): string {
  const names = genreIds
    .map((id) => GENRE_MAP[id])
    .filter((name): name is string => Boolean(name))
  return names.length > 0 ? names.slice(0, 3).join(', ') : 'Drama'
}

function formatTrendingMovie(
  item: TmdbTrendingMovie,
  mediaType: 'movie' | 'tv'
): MovieItem | null {
  const backdrop = toTmdbImageUrl(item.backdrop_path, 'backdrop')
  const poster = toTmdbImageUrl(item.poster_path, 'poster')
  const title = (item.title || item.name || '').trim()

  if (!title || !backdrop || !poster) return null

  const dateStr = item.release_date || item.first_air_date || ''
  const year = dateStr ? dateStr.slice(0, 4) : '2026'

  const parsedItem = movieItemSchema.safeParse({
    id: item.id,
    title: title.toUpperCase(),
    rating: item.vote_average ? item.vote_average.toFixed(1) : '7.0',
    year,
    duration: mediaType === 'movie' ? '2 h 05 min' : '1 Season',
    genres: mapGenreIds(item.genre_ids),
    quality: 'HD',
    backdrop,
    poster,
  })

  return parsedItem.success ? parsedItem.data : null
}

function logZodValidationError(label: string, error: z.ZodError) {
  const formatted =
    typeof z.flattenError === 'function' ? z.flattenError(error) : error.format()
  console.warn(`${label} Zod validation failed:`, formatted)
}

async function fetchTrendingByEndpoint(
  endpoint: string,
  mediaType: 'movie' | 'tv',
  label: string,
  signal?: AbortSignal
): Promise<MovieItem[]> {
  try {
    const { data: rawJson } = await tmdbClient.get<unknown>(endpoint, {
      signal,
      params: buildTmdbAuthParams(),
    })

    const parsed = tmdbTrendingMoviesResponseSchema.safeParse(rawJson)
    if (!parsed.success) {
      logZodValidationError(label, parsed.error)
      return []
    }

    return parsed.data.results
      .map((item) => formatTrendingMovie(item, mediaType))
      .filter((item): item is MovieItem => item !== null)
  } catch (error) {
    if (axios.isCancel(error)) return []
    console.warn(`Failed to fetch ${label}:`, error)
    return []
  }
}

export async function fetchTrendingMovies(
  timeWindow: TrendingTimeWindow = 'week',
  signal?: AbortSignal
): Promise<MovieItem[]> {
  return await fetchTrendingByEndpoint(
    `trending/movie/${timeWindow}`,
    'movie',
    'Trending movies',
    signal
  )
}

export async function fetchTrendingTv(
  timeWindow: TrendingTimeWindow = 'week',
  signal?: AbortSignal
): Promise<MovieItem[]> {
  return await fetchTrendingByEndpoint(
    `trending/tv/${timeWindow}`,
    'tv',
    'Trending TV',
    signal
  )
}

export async function fetchDiscoverMovies(
  options: DiscoverMoviesParams = {},
  signal?: AbortSignal
): Promise<MovieItem[]> {
  try {
    const rawJson = await getDiscoverMoviesApi(options, signal)

    const parsed = tmdbTrendingMoviesResponseSchema.safeParse(rawJson)
    if (!parsed.success) {
      logZodValidationError('Discover movies', parsed.error)
      return []
    }

    return parsed.data.results
      .map((item) => formatTrendingMovie(item, 'movie'))
      .filter((item): item is MovieItem => item !== null)
  } catch (error) {
    if (axios.isCancel(error)) return []
    console.warn('Failed to fetch discover movies:', error)
    return []
  }
}

export async function fetchDiscoverTvShows(
  options: DiscoverMoviesParams = {},
  signal?: AbortSignal
): Promise<MovieItem[]> {
  try {
    const rawJson = await getDiscoverTvShowsApi(options, signal)

    const parsed = tmdbTrendingMoviesResponseSchema.safeParse(rawJson)
    if (!parsed.success) {
      logZodValidationError('Discover TV shows', parsed.error)
      return []
    }

    return parsed.data.results
      .map((item) => formatTrendingMovie(item, 'tv'))
      .filter((item): item is MovieItem => item !== null)
  } catch (error) {
    if (axios.isCancel(error)) return []
    console.warn('Failed to fetch discover TV shows:', error)
    return []
  }
}

export async function getHeroTrendingQuery(
  tab: MediaTab,
  timeWindow: TrendingTimeWindow = 'week',
  signal?: AbortSignal
): Promise<MovieItem[]> {
  if (tab === 'MOVIES') {
    return await fetchTrendingMovies(timeWindow, signal)
  }

  return await fetchTrendingTv(timeWindow, signal)
}