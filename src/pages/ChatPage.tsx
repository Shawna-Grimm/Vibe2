import { useParams, useNavigate } from "react-router-dom"
import { useChat } from "@/hooks/useChat"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Send } from "lucide-react"
import { useState } from "react"
import { getAllProfiles } from "@/lib/storage"

export default function ChatPage() {
  const { matchId } = useParams<{ matchId: string }>()
  const navigate = useNavigate()
  const { messages, isTyping, sendMessage, allThreads } = useChat(matchId || null)
  const [text, setText] = useState("")

  // Resolve current thread user for header (works for dating matches + classifieds)
  const allProfiles = getAllProfiles()
  const currentThreadUser = allProfiles.find(p => p.id === matchId) || (matchId ? { id: matchId, name: "Community Member", photos: [] } : null)

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!text.trim()) return
    sendMessage(text)
    setText("")
  }

  if (!matchId) {
    return (
      <div className="container max-w-2xl px-4 py-6 md:py-8 pb-20 md:pb-8">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tighter mb-5 md:mb-6">Messages</h1>
        {allThreads.length === 0 ? (
          <div className="text-white/60">No conversations yet. Match on Discover or message someone from Classifieds!</div>
        ) : (
          <div className="space-y-2">
            {allThreads.map(t => (
              <button key={t.id} onClick={() => navigate(`/chat/${t.id}`)} className="w-full text-left glass p-4 rounded-2xl flex gap-3 hover:bg-white/5">
                {/* Try to show a photo if we have a full profile */}
                {(() => {
                  const prof = allProfiles.find(p => p.id === t.id)
                  return prof?.photos?.[0] ? (
                    <img src={prof.photos[0]} className="w-12 h-12 rounded-xl object-cover" alt="" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-xs">💬</div>
                  )
                })()}
                <div className="min-w-0">
                  <div className="font-medium">{t.name}</div>
                  <div className="text-sm text-white/60 line-clamp-1">{t.lastMessage?.text || "Say hi!"}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100svh-3.5rem)] md:h-[calc(100svh-4rem)] flex-col pb-16 md:pb-0">
      <div className="border-b border-white/10 p-3 md:p-4 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}><ArrowLeft /></Button>
        {currentThreadUser && (
          <div className="flex items-center gap-3">
            {(() => {
              const prof = allProfiles.find(p => p.id === matchId)
              return prof?.photos?.[0] ? (
                <img src={prof.photos[0]} className="w-8 h-8 md:w-9 md:h-9 rounded-full object-cover border border-white/20" alt="" />
              ) : (
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/10 flex items-center justify-center text-sm">💬</div>
              )
            })()}
            <div>
              <div className="font-medium text-sm md:text-base">{currentThreadUser.name}</div>
              <div className="text-[10px] text-white/50 -mt-0.5">online</div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll p-3 md:p-4 space-y-2.5 md:space-y-3 max-w-2xl mx-auto w-full">
        {messages.length === 0 && (
          <div className="text-center text-white/50 pt-6 md:pt-8 text-sm">Say something nice. They matched with you for a reason.</div>
        )}
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[82%] md:max-w-[78%] px-3.5 md:px-4 py-2 md:py-2.5 text-sm ${m.from === "me" ? "chat-bubble-me" : "chat-bubble-them"}`}>
              {m.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="text-white/50 text-sm pl-1">typing…</div>
        )}
      </div>

      <form onSubmit={handleSend} className="border-t border-white/10 p-2.5 md:p-3 max-w-2xl mx-auto w-full flex gap-2 bg-background sticky bottom-0">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Send a message..."
          className="flex-1 h-11 md:h-10"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend() } }}
        />
        <Button type="submit" className="vibe-gradient text-white px-4 md:px-5 h-11 md:h-10"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  )
}
