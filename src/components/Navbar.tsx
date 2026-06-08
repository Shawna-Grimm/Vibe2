import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Heart, LogOut, User, RefreshCw, Home, MessageCircle, Tag, Users } from "lucide-react"
import { toast } from "sonner"

export function Navbar() {
  const { currentUser, logout, loginDemo } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path: string) => location.pathname.startsWith(path)

  const handleLogout = () => {
    logout()
    navigate("/")
    toast.info("Signed out. Come back soon.")
  }

  const handleReset = () => {
    if (confirm("Reset all demo data? This will log you out and clear everything.")) {
      // storage clearAllDemoData does a reload
      import("@/lib/storage").then(({ clearAllDemoData }) => clearAllDemoData())
    }
  }

  const displayName = currentUser?.name?.split(" ")[0] || "You"

  return (
    <>
      {/* Top navigation bar (always visible, slim) */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-14 md:h-16 items-center justify-between px-4">
          <div className="flex items-center gap-6 md:gap-8">
            <Link to={currentUser ? "/discover" : "/"} className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-2xl vibe-gradient text-white font-bold text-xl md:text-2xl tracking-[-1.5px]">
                V
              </div>
              <span className="font-semibold text-xl md:text-2xl tracking-tighter">Vibe</span>
            </Link>

            {/* Desktop navigation links */}
            {currentUser && (
              <div className="hidden md:flex items-center gap-6 text-sm">
                <Link
                  to="/discover"
                  className={`nav-link ${isActive("/discover") ? "active" : ""}`}
                >
                  Discover
                </Link>
                <Link
                  to="/matches"
                  className={`nav-link ${isActive("/matches") ? "active" : ""}`}
                >
                  Matches
                </Link>
                <Link
                  to="/chat"
                  className={`nav-link ${isActive("/chat") ? "active" : ""}`}
                >
                  Chat
                </Link>
                <Link
                  to="/classifieds"
                  className={`nav-link ${isActive("/classifieds") ? "active" : ""}`}
                >
                  Classifieds
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {!currentUser ? (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="text-xs md:text-sm">
                  <Link to="/login">Log in</Link>
                </Button>
                <Button asChild size="sm" className="vibe-gradient text-white border-0 text-xs md:text-sm">
                  <Link to="/signup">Join</Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    loginDemo()
                    navigate("/discover")
                  }}
                  className="hidden sm:inline-flex border-white/20 text-xs md:text-sm"
                >
                  Demo
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {/* Avatar always visible */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 rounded-full pl-1.5 pr-1 py-1 hover:bg-white/5 transition">
                      <span className="hidden sm:block text-sm text-white/80 pr-1">{displayName}</span>
                      <Avatar className="h-7 w-7 md:h-8 md:w-8 border border-white/20">
                        <AvatarImage src={currentUser.photos[0]} alt={currentUser.name} />
                        <AvatarFallback className="bg-white/10 text-xs">
                          {currentUser.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52 glass">
                    <DropdownMenuLabel className="font-normal">
                      <div className="font-medium text-white">{currentUser.name}</div>
                      <div className="text-xs text-white/60 truncate">{currentUser.email}</div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" /> View profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/discover")} className="cursor-pointer">
                      <Heart className="mr-2 h-4 w-4" /> Discover more
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleReset} className="cursor-pointer text-destructive focus:text-destructive">
                      <RefreshCw className="mr-2 h-4 w-4" /> Reset demo data
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" /> Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar - only for logged in users on small screens */}
      {currentUser && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-background/95 backdrop-blur-xl pb-safe">
          <div className="flex items-center justify-around h-16 px-1 text-xs">
            <Link 
              to="/discover" 
              className={`flex flex-col items-center justify-center flex-1 py-1 ${isActive("/discover") ? "text-white" : "text-white/60"}`}
            >
              <Home className="h-5 w-5 mb-0.5" />
              <span>Discover</span>
            </Link>
            <Link 
              to="/matches" 
              className={`flex flex-col items-center justify-center flex-1 py-1 ${isActive("/matches") ? "text-white" : "text-white/60"}`}
            >
              <Users className="h-5 w-5 mb-0.5" />
              <span>Matches</span>
            </Link>
            <Link 
              to="/chat" 
              className={`flex flex-col items-center justify-center flex-1 py-1 ${isActive("/chat") ? "text-white" : "text-white/60"}`}
            >
              <MessageCircle className="h-5 w-5 mb-0.5" />
              <span>Chat</span>
            </Link>
            <Link 
              to="/classifieds" 
              className={`flex flex-col items-center justify-center flex-1 py-1 ${isActive("/classifieds") ? "text-white" : "text-white/60"}`}
            >
              <Tag className="h-5 w-5 mb-0.5" />
              <span>Classifieds</span>
            </Link>
            <Link 
              to="/profile" 
              className={`flex flex-col items-center justify-center flex-1 py-1 ${isActive("/profile") ? "text-white" : "text-white/60"}`}
            >
              <User className="h-5 w-5 mb-0.5" />
              <span>Profile</span>
            </Link>
          </div>
        </nav>
      )}
    </>
  )
}
