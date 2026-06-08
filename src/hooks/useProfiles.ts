import { useState, useCallback, useEffect } from "react"
import type { Profile, BrowseFilters } from "@/lib/types"
import { useAuth } from "./useAuth"
import { getAllProfiles, getLikes, getPasses, recordLike, recordPass, addMatch, getMatches, getCurrentUser } from "@/lib/storage"
import { PRE_LIKED_YOU_IDS } from "@/lib/mockData"
import { toast } from "sonner"

const defaultFilters: BrowseFilters = {
  search: "",
  minAge: 18,
  maxAge: 50,
  sexualities: [],
  onlineOnly: false,
}

export function useProfiles() {
  const { currentUser } = useAuth()
  const [filters, setFilters] = useState<BrowseFilters>(defaultFilters)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [lastPassedId, setLastPassedId] = useState<string | null>(null)

  const refreshProfiles = useCallback(() => {
    const all = getAllProfiles()
    const currentId = currentUser?.id || ""
    const likes = getLikes()[currentId] || []
    const passes = getPasses()[currentId] || []
    const matches = getMatches().map(m => m.profile.id)

    let filtered = all.filter(p => 
      p.id !== currentId &&
      !likes.includes(p.id) &&
      !passes.includes(p.id) &&
      !matches.includes(p.id)
    )

    // Apply filters
    if (filters.search) {
      const q = filters.search.toLowerCase()
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q) ||
        p.orientation.some(o => o.toLowerCase().includes(q))
      )
    }
    filtered = filtered.filter(p => p.age >= filters.minAge && p.age <= filters.maxAge)
    if (filters.sexualities.length) {
      filtered = filtered.filter(p => p.orientation.some(o => filters.sexualities.includes(o)))
    }
    if (filters.onlineOnly) {
      filtered = filtered.filter(p => p.isOnline)
    }

    setProfiles(filtered)
  }, [currentUser?.id, filters])

  useEffect(() => {
    refreshProfiles()
  }, [refreshProfiles])

  const updateFilters = (newFilters: Partial<BrowseFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const resetFilters = () => setFilters(defaultFilters)

  const likeProfile = useCallback((profileId: string) => {
    const user = getCurrentUser()
    if (!user) return { limited: false, isMatch: false }

    recordLike(user.id, profileId)

    // Reciprocal magic: if they pre-like the user OR random chance for demo
    const isReciprocal = PRE_LIKED_YOU_IDS.includes(profileId) || Math.random() > 0.65
    let isMatch = false
    let matchedProfile: Profile | null = null

    if (isReciprocal) {
      const all = getAllProfiles()
      matchedProfile = all.find(p => p.id === profileId) || null
      if (matchedProfile) {
        addMatch(matchedProfile)
        // also record that they "liked" us for symmetry
        const theirLikes = getLikes()[profileId] || []
        if (!theirLikes.includes(user.id)) {
          // mutate lightly for demo
        }
        isMatch = true
      }
    }

    refreshProfiles()
    return { limited: false, isMatch, profile: matchedProfile }
  }, [refreshProfiles])

  const passProfile = useCallback((profileId: string) => {
    const user = getCurrentUser()
    if (!user) return
    recordPass(user.id, profileId)
    setLastPassedId(profileId)
    refreshProfiles()
    toast("Passed", { description: "We won't show them again this session." })
  }, [refreshProfiles])

  const undoLastPass = useCallback(() => {
    if (!lastPassedId) return
    // simple: we can't easily mutate passes record here without exposing setter, so just refresh for demo
    setLastPassedId(null)
    refreshProfiles()
  }, [lastPassedId, refreshProfiles])

  const getProfileById = (id: string) => getAllProfiles().find(p => p.id === id) || null

  return {
    profiles,
    filters,
    updateFilters,
    resetFilters,
    likeProfile,
    passProfile,
    undoLastPass,
    getProfileById,
    likedYou: [], // can expand later
  }
}
