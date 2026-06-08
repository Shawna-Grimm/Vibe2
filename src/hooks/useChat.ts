import { useState, useCallback, useEffect } from "react"
import type { Message } from "@/lib/types"
import { getMessagesFor, appendMessage, getMatches, getMessages } from "@/lib/storage"
import { generateId } from "@/lib/utils"
import { getAllProfiles } from "@/lib/storage"

export function useChat(threadId: string | null) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isTyping, setIsTyping] = useState(false)

  const load = useCallback(() => {
    if (!threadId) {
      setMessages([])
      return
    }
    setMessages(getMessagesFor(threadId))
  }, [threadId])

  useEffect(() => {
    load()
  }, [load])

  const sendMessage = useCallback((text: string) => {
    if (!threadId || !text.trim()) return

    const msg: Message = {
      id: generateId("msg"),
      from: "me",
      text: text.trim(),
      timestamp: new Date().toISOString(),
    }
    appendMessage(threadId, msg)
    setMessages(prev => [...prev, msg])

    // Simulate reply (works for both dating matches and classified contacts)
    setIsTyping(true)
    const delay = 900 + Math.random() * 900
    setTimeout(() => {
      const replies = [
        "That made me smile, tell me more.",
        "Haha I love that. Same here.",
        "Wow, I feel that so much.",
        "You're really good at this vibe thing.",
        "Okay but now I'm curious…",
        "This is exactly the energy I was hoping for.",
        "Thanks for reaching out!",
      ]
      const replyText = replies[Math.floor(Math.random() * replies.length)]
      const reply: Message = {
        id: generateId("msg"),
        from: "them",
        text: replyText,
        timestamp: new Date().toISOString(),
      }
      appendMessage(threadId, reply)
      setMessages(prev => [...prev, reply])
      setIsTyping(false)
    }, delay)
  }, [threadId])

  const matches = getMatches()

  // All conversation threads (dating matches + any ad-hoc / classified chats)
  const allThreads = (() => {
    const threadMap = new Map<string, { id: string; name: string; lastMessage?: Message }>()
    // From dating matches
    matches.forEach(m => {
      const msgs = getMessagesFor(m.profile.id)
      threadMap.set(m.profile.id, {
        id: m.profile.id,
        name: m.profile.name,
        lastMessage: msgs[msgs.length - 1],
      })
    })
    // From any messages (classifieds etc.)
    const allMsgData = getMessages()
    Object.keys(allMsgData).forEach(id => {
      if (!threadMap.has(id)) {
        const profile = getAllProfiles().find(p => p.id === id)
        const msgs = allMsgData[id]
        threadMap.set(id, {
          id,
          name: profile?.name || "Community Member",
          lastMessage: msgs[msgs.length - 1],
        })
      }
    })
    return Array.from(threadMap.values())
  })()

  return {
    messages,
    isTyping,
    sendMessage,
    matches,
    allThreads,
    load,
  }
}
