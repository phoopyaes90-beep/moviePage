import axios from 'axios'

const rawDomain =
  import.meta.env.VITE_API_DOMAIN || 'https://api.themoviedb.org/3/'

export const TMDB_BASE_URL = rawDomain.endsWith('/')
  ? rawDomain
  : `${rawDomain}/`

export const TMDB_API_TOKEN = import.meta.env.VITE_API_TOKEN
export const TMDB_API_KEY = import.meta.env.VITE_API_KEY

export const TMDB_BACKDROP_URL =
  import.meta.env.VITE_TMDB_BACKDROP_URL || 'https://image.tmdb.org/t/p/w780'

export const TMDB_POSTER_URL =
  import.meta.env.VITE_TMDB_POSTER_URL || 'https://image.tmdb.org/t/p/w500'

export const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    ...(TMDB_API_TOKEN ? { Authorization: `Bearer ${TMDB_API_TOKEN}` } : {}),
  },
})

export function buildTmdbAuthParams() {
  return !TMDB_API_TOKEN && TMDB_API_KEY ? { api_key: TMDB_API_KEY } : undefined
}

export interface DiscoverMoviesParams {
  page?: number
  sortBy?: string
  includeAdult?: boolean
}

export async function getDiscoverTvShowsApi(
  { page = 1, sortBy = 'popularity.desc', includeAdult = false }: DiscoverMoviesParams = {},
  signal?: AbortSignal
): Promise<unknown> {
  const { data } = await tmdbClient.get<unknown>('discover/tv', {
    signal,
    params: {
      ...buildTmdbAuthParams(),
      page,
      sort_by: sortBy,
      include_adult: includeAdult,
    },
  })

  return data
}

export async function getDiscoverMoviesApi(
  { page = 1, sortBy = 'popularity.desc', includeAdult = false }: DiscoverMoviesParams = {},
  signal?: AbortSignal
): Promise<unknown> {
  const { data } = await tmdbClient.get<unknown>('discover/movie', {
    signal,
    params: {
      ...buildTmdbAuthParams(),
      page,
      sort_by: sortBy,
      include_adult: includeAdult,
    },
  })

  return data
}