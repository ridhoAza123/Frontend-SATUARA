"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { IconPesawat } from "@/components/icons/satuara-icons";
import { Input } from "@/components/ui/input";
import { pesanError } from "@/lib/api/client";
import type { ChatMessage, SenderRole } from "@/lib/api/types";
import { config } from "@/lib/config";
import { cn, formatJam, formatTanggal, isSameDay } from "@/lib/utils";
import { chatService } from "@/services";
import { PrivacyNote } from "./privacy-note";

interface ChatPanelProps {
  conversationId: string;
  /** Siapa yang sedang melihat panel ini. */
  viewer: SenderRole;
  header: React.ReactNode;
  privacyText?: string;
  /** Konten tambahan di atas daftar pesan (mis. banner "tanpa laporan"). */
  banner?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

function dayLabel(iso: string) {
  return isSameDay(iso, new Date().toISOString()) ? "Hari ini" : formatTanggal(iso);
}

/**
 * Panel chat terenkripsi (F5/F10).
 * Saat ini memakai polling; bila backend Go menyediakan WebSocket
 * (NEXT_PUBLIC_WS_URL), cukup ganti bagian "sinkronisasi" di bawah.
 */
export function ChatPanel({ conversationId, viewer, header, privacyText, banner, className, compact }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const replyTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // Simpan status "baru" saat pertama dibuka agar label tetap tampil walau sudah ditandai dibaca.
  const newIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    setLoading(true);
    chatService
      .messages(conversationId)
      .then((m) => {
        if (!alive) return;
        newIds.current = new Set(m.filter((x) => x.unread && x.sender !== viewer).map((x) => x.id));
        setMessages(m);
        void chatService.markRead(conversationId, viewer);
      })
      .catch((e) => alive && setError(pesanError(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [conversationId, viewer]);

  // Sinkronisasi pesan baru (polling). Mode simulasi tidak perlu polling.
  useEffect(() => {
    if (config.useMock) return;
    const t = setInterval(async () => {
      const last = messages.at(-1)?.sentAt;
      try {
        const fresh = await chatService.messages(conversationId, last);
        if (fresh.length) {
          setMessages((prev) => [...prev, ...fresh.filter((f) => !prev.some((p) => p.id === f.id))]);
          void chatService.markRead(conversationId, viewer);
        }
      } catch {
        /* coba lagi di interval berikutnya */
      }
    }, config.chatPollMs);
    return () => clearInterval(t);
  }, [conversationId, viewer, messages]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: messages.length ? "smooth" : "auto" });
  }, [messages.length, sending, otherTyping]);

  useEffect(() => {
    const timers = replyTimers.current;
    return () => timers.forEach(clearTimeout);
  }, [conversationId]);

  const grouped = useMemo(() => {
    const out: { day: string; items: ChatMessage[] }[] = [];
    for (const m of messages) {
      const day = dayLabel(m.sentAt);
      const g = out.at(-1);
      if (g && g.day === day) g.items.push(m);
      else out.push({ day, items: [m] });
    }
    return out;
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const msg = await chatService.send(conversationId, text, viewer);
      setMessages((prev) => [...prev, msg]);
      setText("");
      // Mode simulasi: konselor "mengetik" lalu membalas.
      if (config.useMock && viewer === "pelapor") {
        replyTimers.current.push(
          setTimeout(() => setOtherTyping(true), 700),
          setTimeout(async () => {
            const reply = await chatService.simulateReply(conversationId, "konselor");
            setOtherTyping(false);
            if (reply) setMessages((prev) => [...prev, reply]);
          }, 2300),
        );
      }
    } catch (err) {
      setError(pesanError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className={cn("flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface", className)}>
      <div className={cn("flex flex-col gap-3 border-b border-line", compact ? "p-4" : "px-4 py-4 md:px-6")}>
        {header}
        <PrivacyNote>{privacyText ?? "Pesan terenkripsi. Hanya kamu dan konselor ini yang bisa membaca."}</PrivacyNote>
      </div>

      <div ref={listRef} aria-live="polite" className={cn("flex min-h-[320px] flex-1 flex-col gap-4 overflow-y-auto bg-page", compact ? "p-4" : "p-4 md:p-6")}>
        {banner}
        {loading ? (
          <div className="flex flex-1 items-center justify-center text-ink-soft">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <p className="m-auto max-w-sm text-center text-ink-soft">Belum ada pesan. Kamu bisa mulai menulis kapan saja, sesuai kenyamananmu.</p>
        ) : (
          grouped.map((g) => (
            <div key={g.day} className="flex flex-col gap-4">
              <p className="text-center text-small text-ink-soft">{g.day}</p>
              {g.items.map((m) => {
                const mine = m.sender === viewer;
                const isNew = newIds.current.has(m.id);
                return (
                  <div
                    key={m.id}
                    className={cn("flex flex-col gap-1", mine ? "animate-slide-in-right items-end" : "animate-slide-in-left items-start")}
                  >
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-3 text-ink whitespace-pre-wrap break-words transition-shadow duration-300 hover:shadow-float",
                        compact ? "max-w-[86%]" : "max-w-[86%] md:max-w-[440px]",
                        mine ? "bg-soft-purple" : "border border-shield bg-[#f3f9ff] dark:bg-ice-blue",
                      )}
                    >
                      {m.body}
                    </div>
                    <span className={cn("text-caption font-medium", isNew ? "text-on-soft" : "text-ink-soft")}>
                      {formatJam(m.sentAt)}
                      {isNew && " · baru"}
                    </span>
                  </div>
                );
              })}
            </div>
          ))
        )}
        {otherTyping && (
          <div className="flex animate-slide-in-left flex-col items-start gap-1" aria-live="polite">
            <div className="flex items-center gap-1 rounded-2xl border border-line bg-surface px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-typing rounded-full bg-on-soft" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
            <span className="text-caption font-medium text-ink-soft">Konselor sedang mengetik…</span>
          </div>
        )}
        {sending && (
          <div className="flex animate-slide-in-right justify-end" aria-hidden>
            <div className="flex items-center gap-1 rounded-2xl bg-soft-purple/70 px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-typing rounded-full bg-on-soft" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={send} className="flex flex-col gap-2 border-t border-line p-4">
        {error && <p className="text-small text-emergency">{error}</p>}
        <div className="flex items-center gap-3">
          <label htmlFor={`chat-${conversationId}`} className="sr-only">
            Tulis pesan
          </label>
          <Input id={`chat-${conversationId}`} value={text} onChange={(e) => setText(e.target.value)} placeholder="Tulis pesan" autoComplete="off" maxLength={4000} />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            aria-label="Kirim pesan"
            className="group shine flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-pressed hover:shadow-[0_8px_20px_rgb(109_91_208/0.35)] active:scale-90 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {sending ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <IconPesawat className="size-6 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:rotate-12" />
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
