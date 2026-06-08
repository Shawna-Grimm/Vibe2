import { useState, useCallback, useEffect } from "react"
import type { ClassifiedPost, ClassifiedCategory } from "@/lib/types"
import {
  getAllClassifieds,
  createClassifiedPost,
  reportClassified,
  deleteClassified,
  subscribe,
  ensureClassifiedsSeed,
} from "@/lib/storage"
import { MOCK_CLASSIFIEDS } from "@/lib/mockData"
import { useAuth } from "./useAuth"

export interface ClassifiedFilters {
  category: "all" | ClassifiedCategory
  search: string
  location: string
  postedSince: "any" | "24h" | "7d" | "30d"
}

const defaultFilters: ClassifiedFilters = {
  category: "all",
  search: "",
  location: "",
  postedSince: "any",
}

export function useClassifieds() {
  const { currentUser } = useAuth()
  const [posts, setPosts] = useState<ClassifiedPost[]>([])
  const [filters, setFilters] = useState<ClassifiedFilters>(defaultFilters)

  const refresh = useCallback(() => {
    let all = getAllClassifieds()

    // Hide heavily reported posts (basic moderation)
    all = all.filter(p => (p.reports || 0) < 3)

    // Apply filters
    if (filters.category !== "all") {
      all = all.filter(p => p.category === filters.category)
    }
    if (filters.search) {
      const q = filters.search.toLowerCase()
      all = all.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.subcategory || "").toLowerCase().includes(q)
      )
    }
    if (filters.location) {
      const loc = filters.location.toLowerCase()
      all = all.filter(p =>
        p.location.city.toLowerCase().includes(loc) ||
        (p.location.state || "").toLowerCase().includes(loc)
      )
    }
    if (filters.postedSince !== "any") {
      const now = Date.now()
      const cutoff =
        filters.postedSince === "24h" ? now - 1000 * 60 * 60 * 24 :
        filters.postedSince === "7d" ? now - 1000 * 60 * 60 * 24 * 7 :
        now - 1000 * 60 * 60 * 24 * 30
      all = all.filter(p => new Date(p.createdAt).getTime() > cutoff)
    }

    setPosts(all)
  }, [filters])

  useEffect(() => {
    // Seed on first use
    ensureClassifiedsSeed(MOCK_CLASSIFIEDS)

    const unsub = subscribe(refresh)
    refresh()
    return unsub
  }, [refresh])

  const updateFilters = (partial: Partial<ClassifiedFilters>) => {
    setFilters(prev => ({ ...prev, ...partial }))
  }

  const resetFilters = () => setFilters(defaultFilters)

  const createPost = (data: Omit<ClassifiedPost, "id" | "createdAt" | "reports" | "authorId" | "authorName">) => {
    if (!currentUser) return null
    const post = createClassifiedPost({
      ...data,
      authorId: currentUser.id,
      authorName: currentUser.name,
    })
    refresh()
    return post
  }

  const reportPost = (id: string, reason?: string) => {
    reportClassified(id, reason)
    refresh()
  }

  const removePost = (id: string) => {
    deleteClassified(id)
    refresh()
  }

  const getMyPosts = () => {
    if (!currentUser) return []
    return getAllClassifieds().filter(p => p.authorId === currentUser.id && (p.reports || 0) < 3)
  }

  const getPostById = (id: string) => getAllClassifieds().find(p => p.id === id)

  return {
    posts,
    filters,
    updateFilters,
    resetFilters,
    createPost,
    reportPost,
    removePost,
    getMyPosts,
    getPostById,
    refresh,
  }
}
