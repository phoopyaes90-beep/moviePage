import { Menu, User, Search, Moon, Sun, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/theme-provider'

function RedditIcon({ size = 17 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="14" r="7" />
      <circle cx="9.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
      <path d="M9.5 17a3.8 3.8 0 0 0 5 0" />
      <path d="M12 7V3.5l3 1" />
      <circle cx="16.2" cy="4.8" r="1.3" />
      <circle cx="5.2" cy="12.5" r="1.6" />
      <circle cx="18.8" cy="12.5" r="1.6" />
    </svg>
  )
}

export function Navbar() {
  const { theme, setTheme } = useTheme()

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark')
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 w-full flex items-center justify-between gap-2 px-3 sm:px-6 md:px-14 py-4 md:py-6 bg-gradient-to-b from-background/90 via-background/50 to-transparent transition-colors duration-300">
      <div className="flex items-center gap-0.5 sm:gap-2 md:gap-3 shrink-0 text-foreground/75">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Menu"
          className="rounded-full size-8 sm:size-9 md:size-10"
        >
          <Menu className="size-4 sm:size-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="X (Twitter)"
          className="rounded-full size-8 sm:size-9 md:size-10 text-xs sm:text-sm font-bold"
        >
          𝕏
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Reddit"
          className="rounded-full size-8 sm:size-9 md:size-10"
        >
          <RedditIcon size={17} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Telegram"
          className="rounded-full size-8 sm:size-9 md:size-10"
        >
          <Send className="size-4 sm:size-[17px]" />
        </Button>
      </div>

      <div className="min-w-0 truncate text-center text-sm sm:text-xl md:text-3xl font-serif tracking-[0.12em] sm:tracking-[0.22em] md:tracking-[0.28em] font-medium">
        ONLYFLIX
      </div>

      <div className="flex items-center gap-0.5 sm:gap-2 md:gap-3 shrink-0 text-foreground/75">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Account"
          className="rounded-full size-8 sm:size-9 md:size-10"
        >
          <User className="size-4 sm:size-[19px]" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Search"
          className="rounded-full size-8 sm:size-9 md:size-10"
        >
          <Search className="size-4 sm:size-[19px]" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="rounded-full relative size-8 sm:size-9 md:size-10"
        >
          <Sun className="h-[1.1rem] w-[1.1rem] sm:h-[1.2rem] sm:w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.1rem] w-[1.1rem] sm:h-[1.2rem] sm:w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </header>
  )
}