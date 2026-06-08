import { Heart, X, MapPin } from "lucide-react"
import { motion } from "framer-motion"
import type { Profile } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { getDisplaySexualities, formatLocation } from "@/lib/utils"

interface Props {
  profile: Profile
  onClick: () => void
  onLike: () => void
  onPass: () => void
}

export function ProfileCard({ profile, onClick, onLike, onPass }: Props) {
  const mainPhoto = profile.photos[0] || "https://picsum.photos/id/1005/800/1000"
  const hasMultiple = profile.photos.length > 1
  const sexualities = getDisplaySexualities(profile.orientation, 3)
  const loc = formatLocation(profile.city, profile.state, profile.country)

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.005 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-card premium-shadow cursor-pointer profile-card"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3.1] bg-black overflow-hidden">
        <img
          src={mainPhoto}
          alt={profile.name}
          className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.08]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-black/90" />

        {/* Photo count dots */}
        {hasMultiple && (
          <div className="absolute top-3 right-3 flex gap-1">
            {profile.photos.slice(0, 3).map((_, i) => (
              <div key={i} className="h-1 w-1.5 rounded-full bg-white/70" />
            ))}
          </div>
        )}

        {profile.isOnline && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-medium backdrop-blur border border-white/10">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-[hsl(var(--vibe-neon))]" />
            online
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 text-white">
          <div className="flex items-baseline gap-2">
            <span className="text-xl md:text-2xl font-semibold tracking-tighter">{profile.name}</span>
            <span className="text-lg md:text-xl text-white/70">{profile.age}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-xs md:text-sm text-white/70">
            <MapPin className="h-3 w-3 md:h-3.5 md:w-3.5" /> {loc}
          </div>
        </div>
      </div>

      {/* Info + actions */}
      <div className="p-4 pt-3 flex-1 flex flex-col">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {sexualities.map((s, i) => (
            <span key={i} className="vibe-tag text-[10px] px-2.5 py-0.5">{s}</span>
          ))}
        </div>

        <p className="text-sm text-white/80 line-clamp-2 mb-4 flex-1">{profile.bio}</p>

        <div className="flex items-center gap-3 pt-1" onClick={e => e.stopPropagation()}>
          <Button
            variant="outline"
            size="lg"
            onClick={onPass}
            className="flex-1 border-white/20 text-white/80 hover:text-white active:scale-95 h-11 md:h-12 text-sm md:text-base"
          >
            <X className="mr-1.5 h-4 w-4 md:mr-2 md:h-5 md:w-5" /> Pass
          </Button>
          <Button
            onClick={onLike}
            size="lg"
            className="flex-1 vibe-gradient text-white gap-2 active:scale-95 like-btn h-11 md:h-12 text-sm md:text-base"
          >
            <Heart className="h-4 w-4 md:h-5 md:w-5" fill="currentColor" /> Like
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
