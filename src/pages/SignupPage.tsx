import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function SignupPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const { signup, loginDemo } = useAuth()
  const navigate = useNavigate()

  const handleDemo = () => {
    const user = loginDemo()
    toast.success(`Welcome, ${user.name.split(" ")[0]}!`)
    navigate("/discover")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !password) return
    if (password !== confirm) {
      toast.error("Passwords don't match")
      return
    }
    setLoading(true)
    const result = signup(name, email, password)
    setLoading(false)

    if (result.success) {
      toast.success("Account created! Let's build your profile.")
      navigate("/onboarding")
    } else {
      toast.error(result.error || "Couldn't create account")
    }
  }

  return (
    <div className="min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-8 md:py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 md:mb-8">
          <div className="inline-flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-2xl vibe-gradient text-white font-bold text-3xl tracking-[-1.5px] mb-3 md:mb-4">V</div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tighter">Join Vibe</h1>
          <p className="text-white/60 mt-1 text-sm md:text-base">Your community is waiting</p>
        </div>

        <div className="glass rounded-3xl p-8 border border-white/10">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">First name (or nickname)</Label>
              <Input id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1.5" required />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5" required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5" required minLength={6} />
              </div>
              <div>
                <Label htmlFor="confirm">Confirm</Label>
                <Input id="confirm" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} className="mt-1.5" required />
              </div>
            </div>

            <Button type="submit" className="w-full vibe-gradient text-white mt-2" disabled={loading}>
              {loading ? "Creating your profile..." : "Create account & continue"}
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-white/40">
            <div className="h-px flex-1 bg-white/10" /> or <div className="h-px flex-1 bg-white/10" />
          </div>

          <Button onClick={handleDemo} variant="outline" className="w-full border-white/20">
            Skip straight to the demo
          </Button>

          <p className="mt-6 text-center text-sm text-white/60">
            Already have an account? <Link to="/login" className="text-white underline underline-offset-4">Log in</Link>
          </p>
        </div>
        <p className="text-center text-[10px] text-white/40 mt-4">By continuing you agree to our (demo) terms of being kind and fabulous.</p>
      </div>
    </div>
  )
}
