export type Gender =
  | "Man"
  | "Woman"
  | "Non-binary"
  | "Trans man"
  | "Trans woman"
  | "Genderqueer"
  | "Agender"
  | "Genderfluid"
  | "Two-spirit"
  | string

export type Pronoun =
  | "he/him"
  | "she/her"
  | "they/them"
  | "ze/zir"
  | "xe/xem"
  | "any pronouns"
  | "ask me"
  | string

export interface Profile {
  id: string
  name: string
  age: number
  gender: Gender
  pronouns: Pronoun[]
  orientation: string[]          // multi-select, includes "Sapiosexual"
  bio: string
  photos: string[]               // data URLs or external urls for mocks
  lookingFor: string[]
  vibeTags: string[]
  // Explicit location fields (per requirements)
  city: string
  state: string
  country: string
  zipCode: string
  // Optional extras for polish
  isOnline?: boolean
  lastActive?: string
}

export interface CurrentUser extends Profile {
  email: string
}

export interface Message {
  id: string
  from: "me" | "them"
  text: string
  timestamp: string
}

export interface Match {
  profile: Profile
  matchedAt: string
  lastMessage?: Message
}

export type LikeRecord = Record<string, string[]> // userId -> array of liked/passed profile ids

export interface BrowseFilters {
  search: string
  minAge: number
  maxAge: number
  sexualities: string[]
  onlineOnly: boolean
}

// Classifieds types (LGBT+ community board)
export type ClassifiedCategory =
  | 'personals'
  | 'housing'
  | 'forsale'
  | 'services'
  | 'jobs'
  | 'events'

export interface ClassifiedPost {
  id: string
  authorId: string
  authorName: string
  title: string
  description: string
  category: ClassifiedCategory
  subcategory?: string
  price?: number | null
  location: {
    city: string
    state?: string
    country?: string
    zipCode?: string
  }
  photos: string[]          // data URLs
  createdAt: string
  reports?: number          // basic moderation count
}
