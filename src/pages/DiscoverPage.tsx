import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useProfiles } from "@/hooks/useProfiles"
import { ProfileCard } from "@/components/ProfileCard"
import { MatchCelebration } from "@/components/MatchCelebration"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Heart, X } from "lucide-react"
import { toast } from "sonner"
import type { Profile } from "@/lib/types"

export default function DiscoverPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const {
    profiles,
    filters,
    updateFilters,
    resetFilters,
    likeProfile,
    passProfile,
    undoLastPass,
  } = useProfiles()

  const [selected, setSelected] = useState<Profile | null>(null)
  const [celebration, setCelebration] = useState<Profile | null>(null)

  const handleLike = (id: string) => {
    const res = likeProfile(id)
    if (res.isMatch && res.profile) {
      setCelebration(res.profile)
      toast.success(`It's a Vibe with ${res.profile.name}!`)
    } else {
      toast("Liked", { description: "They'll see you if they like you back." })
    }
    setSelected(null)
  }

  const handlePass = (id: string) => {
    passProfile(id)
    setSelected(null)
  }

  const openChat = (p: Profile) => {
    setCelebration(null)
    setSelected(null)
    navigate(`/chat/${p.id}`)
  }

  return (
    <div className="container px-4 py-6 md:py-8 max-w-6xl pb-20 md:pb-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 md:gap-4 mb-5 md:mb-6">
        <div>
          <div className="text-xs tracking-[2px] text-pink-400/70 mb-1">DISCOVER</div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tighter">Find your vibe</h1>
        </div>
        <div className="text-sm text-white/60 hidden md:block">Hey {currentUser?.name.split(" ")[0]}, swipe with intention.</div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 md:gap-3 mb-5 md:mb-6">
        <Input
          value={filters.search}
          onChange={(e) => updateFilters({ search: e.target.value })}
          placeholder="Search name or bio..."
          className="w-full max-w-[200px] search-glass text-sm"
        />

        <div className="flex items-center gap-1.5 text-xs md:text-sm">
          <span className="text-white/50">Age</span>
          <Input
            type="number"
            value={filters.minAge}
            onChange={(e) => updateFilters({ minAge: Math.max(18, parseInt(e.target.value) || 18) })}
            className="w-16 md:w-20 h-9 md:h-10 text-sm"
          />
          <span className="text-white/40">—</span>
          <Input
            type="number"
            value={filters.maxAge}
            onChange={(e) => updateFilters({ maxAge: Math.min(70, parseInt(e.target.value) || 70) })}
            className="w-16 md:w-20 h-9 md:h-10 text-sm"
          />
        </div>

        <Button variant="outline" size="sm" onClick={resetFilters} className="border-white/20 text-xs md:text-sm h-9 md:h-10">Reset</Button>
        <Button variant="ghost" size="sm" onClick={undoLastPass} className="text-white/70 text-xs md:text-sm h-9 md:h-10">Undo</Button>
      </div>

      {/* Grid */}
      {profiles.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-3xl">
          <p className="text-white/60">No more profiles match your current filters.</p>
          <Button variant="ghost" onClick={resetFilters} className="mt-3">Clear filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
          {profiles.map((p) => (
            <ProfileCard
              key={p.id}
              profile={p}
              onClick={() => setSelected(p)}
              onLike={() => handleLike(p.id)}
              onPass={() => handlePass(p.id)}
            />
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden">
          {selected && (
            <>
              <div className="relative">
                <img src={selected.photos[0]} alt="" className="w-full aspect-[16/10] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/70" />
                <div className="absolute bottom-0 p-6 text-white">
                  <div className="text-3xl font-semibold tracking-tighter">{selected.name}, {selected.age}</div>
                  <div className="text-white/80">{selected.city}, {selected.state}</div>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <div className="text-xs text-white/50 mb-1">ABOUT</div>
                  <p className="text-lg leading-snug">{selected.bio}</p>
                </div>

                <div>
                  <div className="text-xs text-white/50 mb-1.5">IDENTITY</div>
                  <div className="flex flex-wrap gap-2">
                    {selected.orientation.map((o, i) => <span key={i} className="vibe-tag">{o}</span>)}
                    {selected.pronouns.map((p, i) => <span key={i} className="vibe-tag opacity-70">{p}</span>)}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1 border-white/20" onClick={() => { handlePass(selected.id); setSelected(null) }}>
                    <X className="mr-2 h-4 w-4" /> Pass
                  </Button>
                  <Button className="flex-1 vibe-gradient text-white" onClick={() => handleLike(selected.id)}>
                    <Heart className="mr-2 h-4 w-4" /> Like
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Celebration */}
      <MatchCelebration
        profile={celebration}
        open={!!celebration}
        onOpenChange={(o) => !o && setCelebration(null)}
        onStartChat={() => celebration && openChat(celebration)}
      />
    </div>
  )
}
