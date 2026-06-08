import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Heart, Users, MessageCircle } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-[calc(100svh-4rem)] bg-background flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center text-center px-5 pt-8 pb-12">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-3xl vibe-gradient text-white font-bold text-3xl md:text-4xl tracking-[-2px]">
            V
          </div>
          <span className="font-semibold text-6xl md:text-7xl tracking-[-3px]">Vibe</span>
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-semibold tracking-[-3px] mb-3 md:mb-4">
          Find Your <span className="text-vibe">Vibe</span>.
        </h1>
        <p className="max-w-md sm:max-w-lg text-lg md:text-xl text-white/70 mb-7 md:mb-9 px-2">
          The modern, sexy, and deeply inclusive dating experience built for the LGBT+ community.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs sm:max-w-none px-2">
          <Button asChild size="lg" className="vibe-gradient text-white text-base md:text-lg px-8 md:px-10 border-0 flex-1 sm:flex-none">
            <Link to="/signup">Create your profile</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="text-base md:text-lg px-6 md:px-8 border-white/20 flex-1 sm:flex-none">
            <Link to="/login">I already have an account</Link>
          </Button>
        </div>

        <div className="mt-6">
          <Button
            variant="ghost"
            onClick={() => {
              // handled by loginDemo in Navbar, but quick link here too
              window.location.href = "/login?demo=1"
            }}
            className="text-white/60 hover:text-white/90"
          >
            Or try the demo instantly →
          </Button>
        </div>

        <div className="mt-10 md:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 max-w-3xl w-full px-2">
          {[
            { icon: Heart, title: "Real connections", desc: "Like, pass, and match with people who share your energy." },
            { icon: Users, title: "Built for us", desc: "Inclusive by design. Every identity, every story, celebrated." },
            { icon: MessageCircle, title: "Vibes that last", desc: "Beautiful chat that feels personal. Simulated replies keep it alive." },
          ].map((f, i) => (
            <div key={i} className="glass rounded-3xl p-4 md:p-6 text-left border border-white/10">
              <f.icon className="h-6 w-6 md:h-7 md:w-7 text-pink-400 mb-3" />
              <div className="font-semibold text-base md:text-lg mb-1">{f.title}</div>
              <p className="text-xs md:text-sm text-white/70">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center text-xs text-white/40 pb-8">
        Demo mode • All data lives in your browser • Made with love for the community
      </div>
    </div>
  )
}
