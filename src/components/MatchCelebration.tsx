import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { Heart, MessageCircle } from "lucide-react"
import type { Profile } from "@/lib/types"

interface Props {
  profile: Profile | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onStartChat: () => void
}

export function MatchCelebration({ profile, open, onOpenChange, onStartChat }: Props) {
  if (!profile) return null

  // Simple celebratory hearts using framer
  const hearts = Array.from({ length: 7 })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden border-white/10 bg-card text-center">
        <div className="relative py-6">
          {/* Floating hearts */}
          <div className="absolute inset-x-0 -top-4 flex justify-center gap-6 pointer-events-none">
            {hearts.map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0, scale: 0.6 }}
                animate={{ y: [-10 - i * 3, -60 - i * 4], opacity: [0, 1, 0] }}
                transition={{ duration: 1.6 + i * 0.08, delay: i * 0.03, ease: "easeOut" }}
                className="text-pink-400/80"
              >
                <Heart className="h-4 w-4" fill="currentColor" />
              </motion.div>
            ))}
          </div>

          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full vibe-gradient text-white">
            <Heart className="h-10 w-10" />
          </div>

          <div className="text-3xl font-semibold tracking-tighter">It's a Vibe!</div>
          <p className="mt-1 text-xl text-white/80">
            You and <span className="font-medium text-white">{profile.name}</span> matched.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <Button
              onClick={() => {
                onOpenChange(false)
                onStartChat()
              }}
              className="vibe-gradient text-white gap-2"
              size="lg"
            >
              <MessageCircle className="h-4 w-4" /> Start chatting
            </Button>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Keep discovering
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
