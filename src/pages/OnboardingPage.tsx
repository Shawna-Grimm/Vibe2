import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SEXUALITIES, GENDER_OPTIONS, PRONOUN_OPTIONS, COUNTRIES } from "@/lib/constants"
import { fileToDataUrl } from "@/lib/utils"
import { toast } from "sonner"
import { ArrowRight, Upload, X, Star } from "lucide-react"

export default function OnboardingPage() {
  const { currentUser, updateProfile } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    name: currentUser?.name || "",
    age: currentUser?.age || 26,
    gender: currentUser?.gender || "Non-binary",
    pronouns: currentUser?.pronouns || ["they/them"] as string[],
    orientation: currentUser?.orientation || [] as string[],
    bio: currentUser?.bio || "",
    photos: currentUser?.photos || [] as string[],
    lookingFor: currentUser?.lookingFor || [] as string[],
    city: currentUser?.city || "",
    state: currentUser?.state || "",
    country: currentUser?.country || "United States",
    zipCode: currentUser?.zipCode || "",
  })
  const [customSexuality, setCustomSexuality] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }))

  const toggleArray = (key: "pronouns" | "orientation" | "lookingFor", value: string) => {
    const current = form[key] as string[]
    if (current.includes(value)) {
      update(key, current.filter(v => v !== value))
    } else {
      update(key, [...current, value])
    }
  }

  const addCustomSexuality = () => {
    const val = customSexuality.trim()
    if (!val) return
    if (!form.orientation.includes(val)) {
      update("orientation", [...form.orientation, val])
    }
    setCustomSexuality("")
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const newPhotos: string[] = []
    for (const file of Array.from(files).slice(0, 6 - form.photos.length)) {
      try {
        const dataUrl = await fileToDataUrl(file)
        newPhotos.push(dataUrl)
      } catch (err) {
        console.error(err)
      }
    }
    update("photos", [...form.photos, ...newPhotos])
    e.target.value = ""
  }

  const removePhoto = (idx: number) => {
    const next = form.photos.filter((_, i) => i !== idx)
    update("photos", next)
  }

  const setMainPhoto = (idx: number) => {
    const next = [...form.photos]
    const [main] = next.splice(idx, 1)
    update("photos", [main, ...next])
  }

  const canProceed = () => {
    if (step === 1) return form.name.trim().length > 1 && form.age > 17
    if (step === 2) return form.orientation.length > 0
    if (step === 3) return form.bio.trim().length >= 15
    if (step === 4) return form.photos.length > 0 && form.city.trim().length > 1
    return true
  }

  const handleComplete = async () => {
    if (!currentUser) return
    setIsSaving(true)

    const updated = updateProfile({
      ...form,
      id: currentUser.id,
      email: currentUser.email,
    })

    setIsSaving(false)

    if (updated) {
      toast.success("Profile complete! Time to find your vibe.")
      navigate("/discover")
    } else {
      toast.error("Something went wrong saving your profile.")
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10 pb-20 md:pb-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs tracking-[2px] text-pink-400/70">STEP {step} / 4</div>
        <h1 className="text-4xl font-semibold tracking-tighter mt-1">Tell us about you</h1>
        <p className="text-white/60">This helps us show you the right people.</p>
      </div>

      {/* Step 1: Basics */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={e => update("name", e.target.value)} className="mt-1.5" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Age</Label>
              <Input type="number" value={form.age} onChange={e => update("age", parseInt(e.target.value) || 18)} className="mt-1.5" />
            </div>
            <div>
              <Label>Gender</Label>
              <select value={form.gender} onChange={e => update("gender", e.target.value)} className="mt-1.5 w-full rounded-2xl border bg-input px-4 h-11">
                {GENDER_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div>
            <Label className="mb-2 block">Pronouns (select all that apply)</Label>
            <div className="flex flex-wrap gap-2">
              {PRONOUN_OPTIONS.map(p => (
                <button key={p} type="button" onClick={() => toggleArray("pronouns", p)} className={`pill ${form.pronouns.includes(p) ? "pill-active" : "pill-inactive"}`}>{p}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Sexuality - includes Sapiosexual prominently */}
      {step === 2 && (
        <div>
          <Label className="mb-2 block">What are your sexualities / orientations? <span className="text-pink-400">(Sapiosexual supported)</span></Label>
          <div className="flex flex-wrap gap-2 mb-4">
            {SEXUALITIES.map(s => (
              <button key={s} type="button" onClick={() => toggleArray("orientation", s)} className={`pill ${form.orientation.includes(s) ? "pill-active" : "pill-inactive"}`}>
                {s}
              </button>
            ))}
            {form.orientation.filter(o => !SEXUALITIES.includes(o as any)).map(o => (
              <button key={o} type="button" onClick={() => toggleArray("orientation", o)} className="pill pill-active">{o} ×</button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input placeholder="Add your own (e.g. Demisexual, etc)" value={customSexuality} onChange={e => setCustomSexuality(e.target.value)} onKeyDown={e => e.key === "Enter" && addCustomSexuality()} />
            <Button type="button" onClick={addCustomSexuality} variant="outline">Add</Button>
          </div>
          <p className="text-xs text-white/50 mt-2">Select at least one. Sapiosexual is right at the top for a reason.</p>
        </div>
      )}

      {/* Step 3: Bio */}
      {step === 3 && (
        <div>
          <Label>Your bio</Label>
          <Textarea value={form.bio} onChange={e => update("bio", e.target.value)} placeholder="I’m a curious soul who loves..." className="mt-1.5 min-h-[140px]" />
          <p className="text-xs text-white/50 mt-1">At least 15 characters. Be yourself — the good stuff.</p>
        </div>
      )}

      {/* Step 4: Location + Photos (core requirement) */}
      {step === 4 && (
        <div className="space-y-8">
          <div>
            <Label className="mb-3 block">Location</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>City</Label>
                <Input value={form.city} onChange={e => update("city", e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label>State / Province</Label>
                <Input value={form.state} onChange={e => update("state", e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label>Country</Label>
                <select value={form.country} onChange={e => update("country", e.target.value)} className="mt-1.5 w-full rounded-2xl border bg-input px-4 h-11">
                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>ZIP / Postal Code</Label>
                <Input value={form.zipCode} onChange={e => update("zipCode", e.target.value)} className="mt-1.5" />
              </div>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Photos (upload 1–6)</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {form.photos.map((photo, idx) => (
                <div key={idx} className="relative group aspect-[4/3] rounded-2xl overflow-hidden border border-white/10">
                  <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  <button onClick={() => removePhoto(idx)} className="absolute top-2 right-2 bg-black/70 rounded-full p-1 opacity-80 hover:opacity-100">
                    <X className="h-3.5 w-3.5" />
                  </button>
                  {idx === 0 && <div className="absolute bottom-2 left-2 text-[10px] bg-black/70 px-1.5 py-px rounded flex items-center gap-1"><Star className="h-3 w-3" /> Main</div>}
                  {idx !== 0 && (
                    <button onClick={() => setMainPhoto(idx)} className="absolute bottom-2 left-2 text-[10px] bg-black/60 hover:bg-black/80 px-1.5 py-px rounded flex items-center gap-1 opacity-0 group-hover:opacity-100">
                      Make main
                    </button>
                  )}
                </div>
              ))}

              {form.photos.length < 6 && (
                <label className="flex flex-col items-center justify-center aspect-[4/3] rounded-2xl border border-dashed border-white/30 hover:border-white/50 cursor-pointer text-center text-sm text-white/60">
                  <Upload className="h-5 w-5 mb-2" />
                  Add photo
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
                </label>
              )}
            </div>
            <p className="text-xs text-white/50 mt-2">First photo is your main profile picture. Tap to reorder main.</p>
          </div>
        </div>
      )}

      <div className="flex justify-between mt-10">
        {step > 1 ? (
          <Button variant="ghost" onClick={() => setStep(s => s - 1)}>Back</Button>
        ) : <div />}

        {step < 4 ? (
          <Button onClick={() => setStep(s => s + 1)} disabled={!canProceed()} className="gap-2 vibe-gradient text-white">
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleComplete} disabled={!canProceed() || isSaving} className="vibe-gradient text-white px-8">
            {isSaving ? "Saving..." : "Complete profile & start vibing"}
          </Button>
        )}
      </div>
    </div>
  )
}
