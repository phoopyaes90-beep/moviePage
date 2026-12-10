import { Send } from 'lucide-react'

export function Footer() {
  return (
    <footer className="mt-auto w-full bg-black text-white px-6 md:px-14 pt-3 pb-8">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="text-xl md:text-[26px] leading-tight font-serif font-normal tracking-[0.12em] uppercase">
          ONLYFLIX
        </div>

        <a
          href="mailto:info@onlyflix.to"
          className="mt-1 text-[11px] leading-normal text-white/65 hover:text-white transition-colors"
        >
          info@onlyflix.to
        </a>

        <a
          href="#privacy-policy"
          className="mt-1 text-[11px] leading-normal text-white/65 hover:text-white transition-colors"
        >
          Privacy Policy
        </a>

        <div className="mt-2.5 flex items-center justify-center gap-3.5 text-white/75">
          <a
            href="#twitter"
            aria-label="X (Twitter)"
            className="hover:text-white transition-colors text-xs font-medium leading-none"
          >
            𝕏
          </a>
          <a
            href="#telegram"
            aria-label="Telegram"
            className="hover:text-white transition-colors leading-none"
          >
            <Send size={13} />
          </a>
        </div>
      </div>
    </footer>
  )
}