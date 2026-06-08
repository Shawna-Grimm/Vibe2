import type { Profile, CurrentUser, Message, Match, LikeRecord, ClassifiedPost } from "./types"

// Keys are namespaced so Vibe2 never collides with sibling Vibe app
const STORAGE_KEYS = {
  CURRENT_USER: "vibe2_current_user",
  PROFILES: "vibe2_profiles",
  LIKES: "vibe2_likes",
  PASSES: "vibe2_passes",
  MATCHES: "vibe2_matches",
  MESSAGES: "vibe2_messages",
  LOGGED_OUT: "vibe2_logged_out",
  CLASSIFIEDS: "vibe2_classifieds",
}

let _currentUser: CurrentUser | null = null
let _profiles: Profile[] = []
let _likes: LikeRecord = {}
let _passes: LikeRecord = {}
let _matches: Match[] = []
let _messages: Record<string, Message[]> = {}
let _classifieds: ClassifiedPost[] = []
let _listeners: Array<() => void> = []

function load() {
  try {
    const u = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
    if (u) _currentUser = JSON.parse(u)

    const p = localStorage.getItem(STORAGE_KEYS.PROFILES)
    if (p) _profiles = JSON.parse(p)

    const l = localStorage.getItem(STORAGE_KEYS.LIKES)
    if (l) _likes = JSON.parse(l)

    const pa = localStorage.getItem(STORAGE_KEYS.PASSES)
    if (pa) _passes = JSON.parse(pa)

    const m = localStorage.getItem(STORAGE_KEYS.MATCHES)
    if (m) _matches = JSON.parse(m)

    const ms = localStorage.getItem(STORAGE_KEYS.MESSAGES)
    if (ms) _messages = JSON.parse(ms)

    const cls = localStorage.getItem(STORAGE_KEYS.CLASSIFIEDS)
    if (cls) _classifieds = JSON.parse(cls)
  } catch (e) {
    console.warn("[vibe2] storage load error", e)
  }
}

function save() {
  try {
    if (_currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(_currentUser))
      localStorage.removeItem(STORAGE_KEYS.LOGGED_OUT)
    }
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(_profiles))
    localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(_likes))
    localStorage.setItem(STORAGE_KEYS.PASSES, JSON.stringify(_passes))
    localStorage.setItem(STORAGE_KEYS.MATCHES, JSON.stringify(_matches))
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(_messages))
    localStorage.setItem(STORAGE_KEYS.CLASSIFIEDS, JSON.stringify(_classifieds))
  } catch (e) {
    console.warn("[vibe2] storage save error", e)
  }
  _listeners.forEach((fn) => fn())
}

load()

export function subscribe(listener: () => void) {
  _listeners.push(listener)
  return () => {
    _listeners = _listeners.filter((l) => l !== listener)
  }
}

export function getCurrentUser(): CurrentUser | null {
  return _currentUser ? { ..._currentUser } : null
}

export function setCurrentUser(user: CurrentUser | null) {
  _currentUser = user ? { ...user } : null
  save()
}

export function getAllProfiles(): Profile[] {
  return [..._profiles]
}

export function saveAllProfiles(profiles: Profile[]) {
  _profiles = [...profiles]
  save()
}

export function getLikes(): LikeRecord {
  return { ..._likes }
}
export function setLikes(likes: LikeRecord) {
  _likes = { ...likes }
  save()
}

export function getPasses(): LikeRecord {
  return { ..._passes }
}
export function setPasses(passes: LikeRecord) {
  _passes = { ...passes }
  save()
}

export function getMatches(): Match[] {
  return [..._matches]
}
export function setMatches(matches: Match[]) {
  _matches = [...matches]
  save()
}

export function getMessages(): Record<string, Message[]> {
  return { ..._messages }
}
export function setMessages(msgs: Record<string, Message[]>) {
  _messages = { ...msgs }
  save()
}

export function clearAllDemoData() {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k))
  _currentUser = null
  _profiles = []
  _likes = {}
  _passes = {}
  _matches = []
  _messages = {}
  _classifieds = []
  save()
  // force hard refresh feel for clean demo
  window.location.reload()
}

/** Seed initial mock profiles + optionally a demo user (called once on boot) */
export function ensureSeed(mockProfiles: Profile[], demoUser?: CurrentUser) {
  if (_profiles.length === 0) {
    _profiles = [...mockProfiles]
  }
  const wasLoggedOut = localStorage.getItem(STORAGE_KEYS.LOGGED_OUT) === "1"
  if (!_currentUser && demoUser && !wasLoggedOut) {
    _currentUser = { ...demoUser }
  }
  save()
}

/** Also seed classifieds when the main ensure runs (for convenience) */
export function ensureSeedWithClassifieds(mockProfiles: Profile[], demoUser: CurrentUser | undefined, mockClassifieds: ClassifiedPost[]) {
  ensureSeed(mockProfiles, demoUser)
  ensureClassifiedsSeed(mockClassifieds)
}

export function markLoggedOut() {
  localStorage.setItem(STORAGE_KEYS.LOGGED_OUT, "1")
  setCurrentUser(null)
}

/** Create or update a match (mutual like) */
export function addMatch(profile: Profile) {
  const exists = _matches.some((m) => m.profile.id === profile.id)
  if (exists) return
  const newMatch: Match = {
    profile: { ...profile },
    matchedAt: new Date().toISOString(),
  }
  _matches.push(newMatch)
  save()
}

/** Record that current user liked or passed someone */
export function recordLike(currentUserId: string, profileId: string) {
  if (!_likes[currentUserId]) _likes[currentUserId] = []
  if (!_likes[currentUserId].includes(profileId)) {
    _likes[currentUserId].push(profileId)
  }
  save()
}

export function recordPass(currentUserId: string, profileId: string) {
  if (!_passes[currentUserId]) _passes[currentUserId] = []
  if (!_passes[currentUserId].includes(profileId)) {
    _passes[currentUserId].push(profileId)
  }
  save()
}

export function getMessagesFor(matchUserId: string): Message[] {
  return _messages[matchUserId] ? [..._messages[matchUserId]] : []
}

export function appendMessage(matchUserId: string, msg: Message) {
  if (!_messages[matchUserId]) _messages[matchUserId] = []
  _messages[matchUserId].push(msg)
  save()
}

/** Remove a match and its thread (unmatch) */
export function removeMatch(matchUserId: string) {
  _matches = _matches.filter((m) => m.profile.id !== matchUserId)
  delete _messages[matchUserId]
  // also clean likes if desired (keep history light)
  save()
}

// ==================== CLASSIFIEDS ====================

export function getAllClassifieds(): ClassifiedPost[] {
  return [..._classifieds].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function getClassifiedById(id: string): ClassifiedPost | undefined {
  return _classifieds.find(c => c.id === id)
}

export function createClassifiedPost(data: Omit<ClassifiedPost, 'id' | 'createdAt' | 'reports'>) {
  const post: ClassifiedPost = {
    ...data,
    id: `cls_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    reports: 0,
  }
  _classifieds.push(post)
  save()
  return post
}

export function reportClassified(id: string, reason?: string) {
  const post = _classifieds.find(c => c.id === id)
  if (!post) return
  post.reports = (post.reports || 0) + 1
  // For demo we can log reason
  if (reason) console.info(`[vibe2] Report on ${id}: ${reason}`)
  save()
}

export function deleteClassified(id: string) {
  _classifieds = _classifieds.filter(c => c.id !== id)
  save()
}

/** Seed demo classifieds (called from hooks or ensure) */
export function ensureClassifiedsSeed(seedPosts: ClassifiedPost[]) {
  if (_classifieds.length === 0) {
    _classifieds = [...seedPosts]
    save()
  }
}
