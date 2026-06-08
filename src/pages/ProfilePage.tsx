import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"

export default function ProfilePage() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  if (!currentUser) return null

  return (
    <div className="container max-w-2xl px-4 py-6 md:py-10 pb-20 md:pb-10">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tighter">{currentUser.name}</h1>
          <p className="text-white/60 text-sm md:text-base">{currentUser.age} • {currentUser.pronouns.join(" / ")}</p>
        </div>
        <Button variant="outline" onClick={() => navigate("/onboarding")} className="self-start sm:self-auto text-sm">Edit profile</Button>
      </div>

      <div className="mt-6 md:mt-8 glass rounded-3xl p-5 md:p-8">
        <div className="mb-5 md:mb-6">
          <div className="text-xs text-white/50 mb-1">BIO</div>
          <p className="text-sm md:text-base">{currentUser.bio || "No bio yet — head to edit."}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
          <div>
            <div className="text-white/50 text-xs">SEXUALITIES</div>
            <div>{currentUser.orientation.join(", ") || "—"}</div>
          </div>
          <div>
            <div className="text-white/50 text-xs">LOCATION</div>
            <div>{[currentUser.city, currentUser.state, currentUser.country].filter(Boolean).join(", ")}</div>
          </div>
        </div>
      </div>

      <div className="mt-6 md:mt-8 flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => navigate("/discover")}>Back to discover</Button>
        <Button variant="ghost" onClick={logout}>Log out</Button>
      </div>
    </div>
  )
}
