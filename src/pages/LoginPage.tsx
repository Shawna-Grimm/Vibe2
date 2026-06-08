import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { login, loginDemo } = useAuth()
  const navigate = useNavigate()
  const [search] = useSearchParams()

  const handleDemo = () => {
    const user = loginDemo()
    toast.success(`Welcome back, ${user.name.split(" ")[0]}!`)
    navigate("/discover")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setLoading(true)
    const result = login(email, password)
    setLoading(false)

    if (result.success) {
      toast.success("Welcome back")
      navigate("/discover")
    } else {
      toast.error(result.error || "Login failed. Try the demo button.")
    }
  }

  // Auto demo if ?demo=1
  if (search.get("demo") === "1") {
    setTimeout(handleDemo, 50)
  }

  return (
    <div className="min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-8 md:py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 md:mb-8">
          <div className="inline-flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-2xl vibe-gradient text-white font-bold text-3xl tracking-[-1.5px] mb-3 md:mb-4">V</div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tighter">Welcome back</h1>
          <p className="text-white/60 mt-1 text-sm md:text-base">Log in to find your vibe</p>
        </div>

        <div className="glass rounded-3xl p-8 border border-white/10">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@beautiful.com"
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="mt-1.5"
              />
              <p className="text-[10px] text-white/50 mt-1">Demo: any email + 4+ chars, or use the button below</p>
            </div>

            <Button type="submit" className="w-full vibe-gradient text-white" disabled={loading}>
              {loading ? "Signing in..." : "Log in"}
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-white/40">
            <div className="h-px flex-1 bg-white/10" /> or <div className="h-px flex-1 bg-white/10" />
          </div>

          <Button onClick={handleDemo} variant="outline" className="w-full border-white/20">
            Try with the demo account
          </Button>

          <p className="mt-6 text-center text-sm text-white/60">
            New here? <Link to="/signup" className="text-white underline underline-offset-4">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
