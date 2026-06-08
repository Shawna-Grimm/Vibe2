import { useState, useEffect, useCallback } from "react"
import type { CurrentUser } from "@/lib/types"
import {
  getCurrentUser,
  setCurrentUser,
  subscribe,
  ensureSeed,
  markLoggedOut,
} from "@/lib/storage"
import { DEMO_USER, MOCK_PROFILES } from "@/lib/mockData"
import { generateId } from "@/lib/utils"

interface AuthState {
  currentUser: CurrentUser | null
  isLoading: boolean
  isAuthenticated: boolean
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    currentUser: getCurrentUser(),
    isLoading: true,
    isAuthenticated: false,
  })

  const refresh = useCallback(() => {
    const user = getCurrentUser()
    setState({
      currentUser: user,
      isLoading: false,
      isAuthenticated: !!user,
    })
  }, [])

  useEffect(() => {
    // Seed demo content on first boot
    ensureSeed(MOCK_PROFILES, DEMO_USER)

    const unsub = subscribe(refresh)

    let existing = getCurrentUser()
    // For development: auto-login a demo user by default so the app runs without manual login
    if (!existing) {
      const demo = { ...DEMO_USER }
      if (demo.photos.length === 0) {
        demo.photos = ["https://picsum.photos/id/1006/800/1000"]
        demo.bio = "Just here to test the vibes. Swipe with intention."
        demo.orientation = ["Pansexual", "Queer"]
        demo.lookingFor = ["Dating", "Long-term"]
        demo.city = "Seattle"
        demo.state = "Washington"
        demo.zipCode = "98101"
      }
      setCurrentUser(demo)
      existing = demo
    }

    if (existing) {
      setState({
        currentUser: existing,
        isLoading: false,
        isAuthenticated: true,
      })
    } else {
      setState((prev) => ({ ...prev, isLoading: false }))
    }

    return unsub
  }, [refresh])

  const login = useCallback((email: string, password: string) => {
    // Demo auth: accept any email + password length >= 4, or the magic "demo123"
    const sanitized = email.toLowerCase().trim()
    if (password.length < 4 && password !== "demo123") {
      return { success: false as const, error: "Password too short" }
    }

    // If there's a saved user with this email, log them in
    const existing = getCurrentUser()
    if (existing && existing.email.toLowerCase() === sanitized) {
      setCurrentUser(existing)
      return { success: true as const, user: existing }
    }

    // Otherwise create a lightweight user shell (they will complete profile)
    const newShell: CurrentUser = {
      ...DEMO_USER,
      id: generateId("user"),
      name: sanitized.split("@")[0] || "New Vibe",
      email: sanitized,
      photos: [],
      bio: "",
    }
    setCurrentUser(newShell)
    return { success: true as const, user: newShell }
  }, [])

  const signup = useCallback((name: string, email: string, password: string) => {
    if (password.length < 6) {
      return { success: false as const, error: "Password must be at least 6 characters" }
    }
    const sanitizedEmail = email.toLowerCase().trim()
    const sanitizedName = name.trim() || "New Vibe"

    const newUser: CurrentUser = {
      ...DEMO_USER,
      id: generateId("user"),
      name: sanitizedName,
      email: sanitizedEmail,
      photos: [],
      bio: "",
      orientation: [],
      lookingFor: [],
      vibeTags: [],
      city: "",
      state: "",
      country: "United States",
      zipCode: "",
    }
    setCurrentUser(newUser)
    return { success: true as const, user: newUser }
  }, [])

  const loginDemo = useCallback(() => {
    const demo = { ...DEMO_USER }
    // Give the demo user a nice starter profile so they can immediately browse
    if (demo.photos.length === 0) {
      demo.photos = ["https://picsum.photos/id/1006/800/1000"]
      demo.bio = "Just here to test the vibes. Swipe with intention."
      demo.orientation = ["Pansexual", "Queer"]
      demo.lookingFor = ["Dating", "Long-term"]
      demo.city = "Seattle"
      demo.state = "Washington"
      demo.zipCode = "98101"
    }
    setCurrentUser(demo)
    return demo
  }, [])

  const logout = useCallback(() => {
    markLoggedOut()
  }, [])

  const updateProfile = useCallback((updates: Partial<CurrentUser>) => {
    const current = getCurrentUser()
    if (!current) return null
    const updated: CurrentUser = {
      ...current,
      ...updates,
    }
    setCurrentUser(updated)
    return updated
  }, [])

  const isProfileComplete = useCallback((user?: CurrentUser | null) => {
    const u = user || state.currentUser
    if (!u) return false
    return (
      u.photos.length > 0 &&
      (u.bio?.trim().length || 0) >= 20 &&
      u.orientation.length > 0 &&
      u.city.trim().length > 0
    )
  }, [state.currentUser])

  return {
    ...state,
    login,
    signup,
    loginDemo,
    logout,
    updateProfile,
    isProfileComplete,
    refresh,
  }
}
