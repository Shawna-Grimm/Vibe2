import { useNavigate } from "react-router-dom"
import { getMatches } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"
import { useEffect, useState } from "react"
import type { Match } from "@/lib/types"

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    setMatches(getMatches())
  }, [])

  if (matches.length === 0) {
    return (
      <div className="container px-4 py-10 max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tighter mb-2">Your Matches</h1>
        <p className="text-white/60 mb-8">People who vibe with you.</p>
        <div className="glass rounded-3xl p-10 text-center border border-white/10">
          <Heart className="mx-auto mb-4 h-8 w-8 text-pink-400/70" />
          <p className="text-white/70">No matches yet. Go like some amazing people on Discover!</p>
          <Button className="mt-6 vibe-gradient text-white" onClick={() => navigate("/discover")}>
            Start discovering
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-6 md:py-8 max-w-4xl pb-20 md:pb-8">
      <h1 className="text-3xl md:text-4xl font-semibold tracking-tighter mb-1">Your Matches</h1>
      <p className="text-white/60 mb-6 md:mb-8">These people feel the vibe too.</p>

      <div className="grid gap-3 sm:gap-4 sm:grid-cols-2">
        {matches.map((m) => (
          <div key={m.profile.id} className="glass rounded-3xl p-3 sm:p-4 flex gap-3 sm:gap-4 border border-white/10">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10">
              <img src={m.profile.photos[0]} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-base sm:text-lg tracking-tight">{m.profile.name}, {m.profile.age}</div>
              <div className="text-xs sm:text-sm text-white/70 line-clamp-2 mb-2">{m.profile.bio}</div>
              <Button size="sm" onClick={() => navigate(`/chat/${m.profile.id}`)} className="vibe-gradient text-white text-xs sm:text-sm">
                Chat
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
