import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { ChatMessage, Conversation, SenderRole } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay, nowIso, persist } from "@/lib/mock/store";

const SIMULATED_REPLIES = [
  "Terima kasih sudah berbagi. Aku membaca pesanmu dengan saksama.",
  "Kamu tidak sendirian. Kita bisa pelan-pelan, sesuai kenyamananmu.",
  "Kalau kamu mau, aku bisa jelaskan pilihan langkah berikutnya. Tidak ada yang harus diputuskan sekarang.",
  "Baik, aku catat ya. Ada hal lain yang ingin kamu sampaikan?",
];

function mockConversation(id: string): Conversation | null {
  const d = db();
  const c = d.conversations.find((x) => x.id === id);
  if (!c) return null;
  const msgs = d.messages.filter((m) => m.conversationId === id);
  const last = msgs[msgs.length - 1];
  return {
    id: c.id,
    kind: c.kind,
    caseCode: c.caseCode,
    counselor: d.counselors.find((k) => k.id === c.counselorId)!,
    lastMessage: last ? { body: last.body, sender: last.sender, sentAt: last.sentAt } : null,
    unread: msgs.filter((m) => m.unread && m.sender === "konselor").length,
  };
}

/**
 * F5 (chat tanpa laporan) & F10 (room chat per tiket).
 * Isi pesan dienkripsi oleh backend; frontend hanya menampilkan.
 */
export const chatService = {
  /** Percakapan milik mahasiswa yang login. */
  async conversations(): Promise<Conversation[]> {
    if (config.useMock) {
      const d = db();
      const own = new Set(d.cases.filter((c) => c.ownerIsDemoStudent).map((c) => c.conversationId));
      const list = d.conversations
        .filter((c) => c.kind === "tanpa_laporan" || own.has(c.id))
        .map((c) => mockConversation(c.id)!)
        .sort((a, b) => (b.lastMessage?.sentAt ?? "").localeCompare(a.lastMessage?.sentAt ?? ""));
      return delay(list);
    }
    return api.get<Conversation[]>(endpoints.chat.conversations);
  },

  /** Mulai (atau ambil) percakapan "ingin didengar dulu" dengan ULTKSP. */
  async startListening(): Promise<Conversation> {
    if (config.useMock) {
      const d = db();
      let c = d.conversations.find((x) => x.kind === "tanpa_laporan");
      if (!c) {
        c = { id: `conv-listening-${Date.now()}`, kind: "tanpa_laporan", caseCode: null, counselorId: "k-sari" };
        d.conversations.push(c);
        persist();
      }
      return delay(mockConversation(c.id)!);
    }
    return api.post<Conversation>(endpoints.chat.startListening);
  },

  async messages(conversationId: string, after?: string): Promise<ChatMessage[]> {
    if (config.useMock) {
      return delay(
        db().messages.filter((m) => m.conversationId === conversationId && (!after || m.sentAt > after)),
        120,
      );
    }
    return api.get<ChatMessage[]>(endpoints.chat.messages(conversationId), { query: { after } });
  },

  async send(conversationId: string, body: string, as: SenderRole): Promise<ChatMessage> {
    const text = body.trim();
    if (!text) throw new Error("Pesan kosong.");
    if (config.useMock) {
      const msg: ChatMessage = { id: `m-${Date.now()}`, conversationId, sender: as, body: text, sentAt: nowIso(), unread: true };
      db().messages.push(msg);
      persist();
      return delay(msg, 150);
    }
    // Backend menentukan pengirim dari sesi; `as` hanya dipakai mode simulasi.
    return api.post<ChatMessage>(endpoints.chat.messages(conversationId), { body: text });
  },

  /**
   * KHUSUS MODE SIMULASI: konselor membalas otomatis agar demo chat terasa hidup.
   * Di backend sungguhan balasan datang dari konselor lewat polling/WebSocket.
   */
  async simulateReply(conversationId: string, from: SenderRole): Promise<ChatMessage | null> {
    if (!config.useMock) return null;
    const d = db();
    const count = d.messages.filter((m) => m.conversationId === conversationId && m.sender === from).length;
    const body = SIMULATED_REPLIES[count % SIMULATED_REPLIES.length]!;
    const msg: ChatMessage = { id: `m-${Date.now()}-r`, conversationId, sender: from, body, sentAt: nowIso(), unread: false };
    d.messages.push(msg);
    persist();
    return delay(msg, 50);
  },

  /** Tandai pesan dari pihak lain sebagai sudah dibaca. */
  async markRead(conversationId: string, reader: SenderRole): Promise<void> {
    if (config.useMock) {
      db().messages.forEach((m) => {
        if (m.conversationId === conversationId && m.sender !== reader) m.unread = false;
      });
      persist();
      return;
    }
    await api.post(endpoints.chat.read(conversationId));
  },
};
