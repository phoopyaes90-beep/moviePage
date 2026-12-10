import { z } from 'zod'

export const mediaTabSchema = z.enum(['MOVIES', 'TV SHOWS'])
export const trendingTimeWindowSchema = z.enum(['day', 'week'])

export const movieItemSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1),
  subtitle: z.string().trim().min(1).optional(),
  rating: z.string().trim().min(1),
  year: z.string().regex(/^\d{4}$/),
  duration: z.string().trim().min(1),
  genres: z.string().trim().min(1),
  quality: z.string().trim().min(1).optional(),
  backdrop: z.string().url(),
  poster: z.string().url(),
})

export const tmdbTrendingMovieSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().optional(),
  name: z.string().trim().optional(),
  media_type: z.enum(['movie', 'tv', 'person']).optional(),
  vote_average: z.number().min(0).max(10).catch(0),
  release_date: z.string().optional(),
  first_air_date: z.string().optional(),
  genre_ids: z.array(z.number().int().positive()).catch([]),
  backdrop_path: z.string().trim().min(1).nullable().optional(),
  poster_path: z.string().trim().min(1).nullable().optional(),
})

export const tmdbTrendingMoviesResponseSchema = z.object({
  page: z.number().int().positive().optional(),
  results: z.array(tmdbTrendingMovieSchema),
})

export type MovieItem = z.infer<typeof movieItemSchema>
export type MediaTab = z.infer<typeof mediaTabSchema>
export type TrendingTimeWindow = z.infer<typeof trendingTimeWindowSchema>
export type TmdbTrendingMovie = z.infer<typeof tmdbTrendingMovieSchema>