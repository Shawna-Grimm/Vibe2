import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Convert a File (from <input type=file>) to a base64 data URL for storage & preview */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/** Generate a simple unique id */
export function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
}

/** Nicely format location for display */
export function formatLocation(city?: string, state?: string, country?: string): string {
  const parts = [city, state, country].filter(Boolean)
  return parts.length ? parts.join(", ") : "Somewhere fabulous"
}

/** Return first N sexualities for badges, with "Sapiosexual" always shown if present */
export function getDisplaySexualities(orientations: string[] = [], max = 3): string[] {
  if (!orientations.length) return []
  const hasSapio = orientations.some(o => o.toLowerCase() === "sapiosexual")
  let result = [...orientations]
  if (hasSapio) {
    result = ["Sapiosexual", ...result.filter(o => o.toLowerCase() !== "sapiosexual")]
  }
  return result.slice(0, max)
}
