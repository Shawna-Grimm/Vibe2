import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useClassifieds } from "@/hooks/useClassifieds"
import { CLASSIFIED_CATEGORIES, type ClassifiedCategoryKey } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { fileToDataUrl, formatLocation } from "@/lib/utils"
import { toast } from "sonner"
import { Plus, Flag, MessageCircle, X, Star, Clock } from "lucide-react"
import type { ClassifiedPost, ClassifiedCategory } from "@/lib/types"

const categoryKeys = Object.keys(CLASSIFIED_CATEGORIES) as ClassifiedCategoryKey[]

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export default function ClassifiedsPage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const {
    posts,
    filters,
    updateFilters,
    resetFilters,
    createPost,
    reportPost,
    removePost,
    getMyPosts,
    getPostById,
  } = useClassifieds()

  const [showCreate, setShowCreate] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [showMine, setShowMine] = useState(false)
  const [reportReason, setReportReason] = useState("")
  const [showReport, setShowReport] = useState(false)
  const [reportingId, setReportingId] = useState<string | null>(null)

  // Create form state
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "personals" as ClassifiedCategory,
    subcategory: "",
    price: "" as string | number,
    city: "",
    state: "",
    country: "United States",
    zipCode: "",
    photos: [] as string[],
  })

  const detailPost = detailId ? getPostById(detailId) : null
  const myPosts = getMyPosts()
  const displayedPosts = showMine ? myPosts : posts

  const updateForm = (k: string, v: any) => setForm(prev => ({ ...prev, [k]: v }))

  const handleCategoryChange = (cat: ClassifiedCategory) => {
    updateForm("category", cat)
    // reset sub when category changes
    const firstSub = CLASSIFIED_CATEGORIES[cat as ClassifiedCategoryKey]?.subs[0] || ""
    updateForm("subcategory", firstSub)
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const newOnes: string[] = []
    for (const f of Array.from(files).slice(0, 5 - form.photos.length)) {
      try {
        const url = await fileToDataUrl(f)
        newOnes.push(url)
      } catch {}
    }
    updateForm("photos", [...form.photos, ...newOnes])
    e.target.value = ""
  }

  const removePhoto = (idx: number) => {
    const next = form.photos.filter((_, i) => i !== idx)
    updateForm("photos", next)
  }

  const makeMainPhoto = (idx: number) => {
    const next = [...form.photos]
    const [main] = next.splice(idx, 1)
    updateForm("photos", [main, ...next])
  }

  const openReport = (id: string) => {
    setReportingId(id)
    setReportReason("")
    setShowReport(true)
  }

  const submitReport = () => {
    if (!reportingId) return
    reportPost(reportingId, reportReason || "No reason given")
    toast.success("Thanks for the report. Moderators have been notified.")
    setShowReport(false)
    setReportingId(null)
    if (detailId === reportingId) setDetailId(null)
  }

  const handleCreate = () => {
    if (!form.title.trim() || !form.description.trim() || !form.city.trim()) {
      toast.error("Please fill title, description, and city at minimum.")
      return
    }

    const priceNum = form.price === "" ? null : Number(form.price)

    const created = createPost({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      subcategory: form.subcategory || undefined,
      price: priceNum,
      location: {
        city: form.city.trim(),
        state: form.state.trim() || undefined,
        country: form.country,
        zipCode: form.zipCode.trim() || undefined,
      },
      photos: form.photos,
    })

    if (created) {
      toast.success("Your classified has been posted!")
      setShowCreate(false)
      // reset form
      setForm({
        title: "", description: "", category: "personals", subcategory: "",
        price: "", city: "", state: "", country: "United States", zipCode: "", photos: [],
      })
    }
  }

  const contactPoster = (post: ClassifiedPost) => {
    if (post.authorId === currentUser?.id) {
      toast.info("This is your own post.")
      return
    }
    setDetailId(null)
    navigate(`/chat/${post.authorId}`)
    toast(`Opening chat with ${post.authorName}`)
  }

  const isOwnPost = (post: ClassifiedPost) => post.authorId === currentUser?.id

  return (
    <div className="container px-4 py-6 md:py-8 max-w-6xl pb-24 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 md:mb-6">
        <div>
          <div className="text-xs tracking-[2px] text-pink-400/70 mb-1">COMMUNITY BOARD</div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tighter">Classifieds</h1>
        </div>
        <Button onClick={() => setShowCreate(true)} className="vibe-gradient text-white gap-2 w-full sm:w-auto">
          <Plus className="h-4 w-4" /> Post New
        </Button>
      </div>

      {/* Filters */}
      <div className="glass rounded-3xl p-4 mb-6 border border-white/10">
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => updateFilters({ category: "all" })}
            className={`pill text-xs ${filters.category === "all" ? "pill-active" : "pill-inactive"}`}
          >
            All
          </button>
          {categoryKeys.map(key => {
            const cat = CLASSIFIED_CATEGORIES[key]
            return (
              <button
                key={key}
                onClick={() => updateFilters({ category: key })}
                className={`pill text-xs ${filters.category === key ? "pill-active" : "pill-inactive"}`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Input
            value={filters.search}
            onChange={e => updateFilters({ search: e.target.value })}
            placeholder="Search title or description..."
            className="w-full max-w-xs search-glass"
          />
          <Input
            value={filters.location}
            onChange={e => updateFilters({ location: e.target.value })}
            placeholder="City or neighborhood"
            className="w-full max-w-[180px] search-glass"
          />

          <select
            value={filters.postedSince}
            onChange={e => updateFilters({ postedSince: e.target.value as any })}
            className="rounded-2xl border bg-input px-3 h-10 text-sm"
          >
            <option value="any">Any time</option>
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-white/70">Clear filters</Button>

          <div className="flex-1" />

          <Button
            variant={showMine ? "default" : "outline"}
            size="sm"
            onClick={() => setShowMine(!showMine)}
            className={showMine ? "vibe-gradient text-white border-0" : "border-white/20"}
          >
            {showMine ? "Showing My Posts" : "My Posts"}
          </Button>
          {showMine && <Button variant="ghost" size="sm" onClick={() => setShowMine(false)}>Show All</Button>}
        </div>
      </div>

      {/* Posts Grid */}
      {displayedPosts.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-3xl">
          <p className="text-white/60">No listings match your filters right now.</p>
          <div className="mt-3 flex justify-center gap-2">
            <Button variant="ghost" onClick={resetFilters}>Clear filters</Button>
            <Button onClick={() => setShowCreate(true)} className="vibe-gradient text-white">Post something</Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedPosts.map(post => {
            const isMine = isOwnPost(post)
            return (
              <div
                key={post.id}
                onClick={() => setDetailId(post.id)}
                className="group glass rounded-3xl overflow-hidden border border-white/10 cursor-pointer hover:border-white/20 transition flex flex-col"
              >
                {post.photos[0] && (
                  <div className="relative h-44 bg-black">
                    <img src={post.photos[0]} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/60" />
                    {post.price != null && (
                      <div className="absolute top-3 right-3 bg-black/70 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                        ${post.price}
                      </div>
                    )}
                  </div>
                )}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-lg tracking-tight leading-tight line-clamp-2">{post.title}</div>
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-[10px]">
                    <span className="vibe-tag px-2 py-0.5 text-[10px]">{CLASSIFIED_CATEGORIES[post.category].label}</span>
                    {post.subcategory && <span className="text-white/50">{post.subcategory}</span>}
                  </div>

                  <p className="mt-2 text-sm text-white/80 line-clamp-3 flex-1">{post.description}</p>

                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                    <div>{formatLocation(post.location.city, post.location.state, post.location.country)}</div>
                    <div className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(post.createdAt)}</div>
                  </div>

                  <div className="mt-2 text-xs text-white/50 flex items-center justify-between">
                    <span>by {post.authorName}{isMine && " (you)"}</span>
                    {isMine && (
                      <button onClick={(e) => { e.stopPropagation(); removePost(post.id); toast("Post removed") }} className="text-destructive/80 hover:text-destructive">Delete</button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl tracking-tight">Post a Classified</DialogTitle>
          </DialogHeader>

          <div className="space-y-5 pt-2">
            <div>
              <Label>Title</Label>
              <Input value={form.title} onChange={e => updateForm("title", e.target.value)} placeholder="Cozy room available in queer house..." className="mt-1.5" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <select value={form.category} onChange={e => handleCategoryChange(e.target.value as ClassifiedCategory)} className="mt-1.5 w-full rounded-2xl border bg-input px-4 h-11">
                  {categoryKeys.map(k => (
                    <option key={k} value={k}>{CLASSIFIED_CATEGORIES[k].label}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Subcategory</Label>
                <select value={form.subcategory} onChange={e => updateForm("subcategory", e.target.value)} className="mt-1.5 w-full rounded-2xl border bg-input px-4 h-11">
                  {(CLASSIFIED_CATEGORIES[form.category as ClassifiedCategoryKey]?.subs || []).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => updateForm("description", e.target.value)} placeholder="Details, what you're looking for, any requirements..." className="mt-1.5 min-h-[110px]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Price (optional — leave blank if N/A)</Label>
                <Input type="number" value={form.price} onChange={e => updateForm("price", e.target.value)} placeholder="85" className="mt-1.5" />
              </div>
              <div className="text-xs text-white/50 self-end pb-1">For sale, services, and some gigs/events.</div>
            </div>

            {/* Location (same spirit as onboarding) */}
            <div>
              <Label>Location</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1.5">
                <Input placeholder="City" value={form.city} onChange={e => updateForm("city", e.target.value)} />
                <Input placeholder="State" value={form.state} onChange={e => updateForm("state", e.target.value)} />
                <select value={form.country} onChange={e => updateForm("country", e.target.value)} className="rounded-2xl border bg-input px-4 h-11 col-span-2 sm:col-span-1">
                  {["United States", "Canada", "United Kingdom", "Australia", "Germany", "Other"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <Input placeholder="ZIP / Postal" value={form.zipCode} onChange={e => updateForm("zipCode", e.target.value)} className="col-span-2 sm:col-span-1" />
              </div>
            </div>

            {/* Photos */}
            <div>
              <Label>Photos (up to 5)</Label>
              <div className="mt-2 grid grid-cols-3 sm:grid-cols-5 gap-3">
                {form.photos.map((p, idx) => (
                  <div key={idx} className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 group">
                    <img src={p} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <button onClick={() => removePhoto(idx)} className="absolute top-1.5 right-1.5 bg-black/70 rounded-full p-1 opacity-80 hover:opacity-100"><X className="h-3.5 w-3.5" /></button>
                    {idx === 0 && <div className="absolute bottom-1.5 left-1.5 text-[10px] bg-black/70 px-1.5 rounded flex items-center gap-1"><Star className="h-3 w-3" /> Main</div>}
                    {idx !== 0 && <button onClick={() => makeMainPhoto(idx)} className="absolute bottom-1.5 left-1.5 text-[10px] bg-black/60 hover:bg-black/80 px-1.5 rounded opacity-0 group-hover:opacity-100">Make main</button>}
                  </div>
                ))}
                {form.photos.length < 5 && (
                  <label className="flex flex-col items-center justify-center aspect-video rounded-2xl border border-dashed border-white/30 hover:border-white/50 cursor-pointer text-center text-xs text-white/60">
                    <Plus className="h-4 w-4 mb-1" />
                    Add photo
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
                  </label>
                )}
              </div>
              <p className="text-[10px] text-white/50 mt-1">First photo is the main preview.</p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button onClick={handleCreate} className="vibe-gradient text-white">Post Classified</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailPost} onOpenChange={(o) => !o && setDetailId(null)}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden">
          {detailPost && (
            <>
              {detailPost.photos[0] && (
                <div className="relative h-72 bg-black">
                  <img src={detailPost.photos[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/70" />
                  {detailPost.price != null && (
                    <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full font-medium text-sm">${detailPost.price}</div>
                  )}
                </div>
              )}

              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-2xl font-semibold tracking-tight">{detailPost.title}</div>
                    <div className="text-sm text-white/70 mt-0.5">{CLASSIFIED_CATEGORIES[detailPost.category].label}{detailPost.subcategory ? ` • ${detailPost.subcategory}` : ""}</div>
                  </div>
                  <div className="text-right text-xs text-white/60">
                    {timeAgo(detailPost.createdAt)}<br />
                    by {detailPost.authorName}
                  </div>
                </div>

                <div className="my-5 text-[15px] leading-relaxed whitespace-pre-wrap">{detailPost.description}</div>

                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm mb-6">
                  <div><span className="text-white/50">Location:</span> {formatLocation(detailPost.location.city, detailPost.location.state, detailPost.location.country)}</div>
                  {detailPost.location.zipCode && <div><span className="text-white/50">ZIP:</span> {detailPost.location.zipCode}</div>}
                </div>

                <div className="flex flex-wrap gap-3">
                  {!isOwnPost(detailPost) && (
                    <Button onClick={() => contactPoster(detailPost)} className="vibe-gradient text-white gap-2">
                      <MessageCircle className="h-4 w-4" /> Message {detailPost.authorName.split(" ")[0]}
                    </Button>
                  )}
                  {isOwnPost(detailPost) && (
                    <Button variant="destructive" onClick={() => { removePost(detailPost.id); setDetailId(null); toast("Post deleted") }}>Delete my post</Button>
                  )}
                  <Button variant="outline" onClick={() => openReport(detailPost.id)} className="border-white/20 text-white/80 gap-2">
                    <Flag className="h-4 w-4" /> Report
                  </Button>
                  <Button variant="ghost" onClick={() => setDetailId(null)}>Close</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Report Dialog */}
      <Dialog open={showReport} onOpenChange={setShowReport}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Report this post</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-white/70">Help keep our community safe. What's the issue?</p>
            <select value={reportReason} onChange={e => setReportReason(e.target.value)} className="w-full rounded-2xl border bg-input px-4 h-11">
              <option value="">Select a reason...</option>
              <option value="Spam or scam">Spam or scam</option>
              <option value="Harassment or hate">Harassment or hate</option>
              <option value="Inappropriate content">Inappropriate content</option>
              <option value="Misleading / fake">Misleading / fake</option>
              <option value="Other">Other</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setShowReport(false)}>Cancel</Button>
              <Button onClick={submitReport} disabled={!reportReason} className="vibe-gradient text-white">Submit Report</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
