import { DiscoverTvShowsSection } from './DiscoverTvShowsSection'
import { DiscoverMoviesSection } from './DiscoverMovies'
import { Footer } from './Footer'
import { HeroSlider } from './heroSlider'
import { Navbar } from './navbar'
import { TrendingMoviesSection } from './TrendingMoviesSection'
import { TrendingTvShowsSection } from './TrendingTvShowsSection'
import { BestMoviesSection } from './bestMovie'
import { BestTvShowsSection } from './bestTVShows'

type Props = {}

const CarPage = (_props: Props) => {
  return (
    <div className="relative w-full min-h-dvh flex flex-col overflow-x-hidden bg-background text-foreground select-none transition-colors duration-300">
      <Navbar />
      <main className="flex-1">
        <HeroSlider />
        <DiscoverMoviesSection title="FEATURED MOVIES" />
        <DiscoverTvShowsSection title="FEATURED TV SHOWS" />
        <TrendingMoviesSection title="TRENDING MOVIES" />
        <TrendingTvShowsSection title="TRENDING TV SHOWS" />
        <BestMoviesSection title="BEST 2026 MOVIES" />
        <BestTvShowsSection title="BEST 2026 TV SHOWS" />
      </main>
      <Footer />
    </div>
  )
}

export default CarPage