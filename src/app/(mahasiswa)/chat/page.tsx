"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { IconChatHati } from "@/components/icons/satuara-icons";
import { ErrorBlock, InitialAvatar, LoadingBlock, PageTitle } from "@/components/shared/bits";
import { ChatPanel } from "@/components/shared/chat-panel";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import type { Conversation } from "@/lib/api/types";
import { cn, formatJam, inisial, isSameDay } from "@/lib/utils";
import { chatService } from "@/services";

function title(c: Conversation) {
  return c.kind === "tanpa_laporan" ? `Konselor ${c.counselor.unit} · tanpa laporan` : `${c.caseCode} · ${inisial(c.counselor.name)}`;
}

function waktu(iso?: string) {
  if (!iso) return "";
  if (isSameDay(iso, new Date().toISOString())) return formatJam(iso);
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function ChatView() {
  const params = useSearchParams();
  const router = useRouter();
  const list = useApi(() => chatService.conversations());
  const [active, setActive] = useState<string | null>(params.get("c"));
  const started = useRef(false);

  // ?mulai=1 → buka percakapan "ingin didengar dulu" (F5)
  useEffect(() => {
    if (params.get("mulai") !== "1" || started.current) return;
    started.current = true;
    chatService.startListening().then(async (conv) => {
      setActive(conv.id);
      router.replace(`/chat?c=${conv.id}`);
      await list.refetch();
    });
  }, [params, router, list]);

  useEffect(() => {
    if (!active && list.data?.length) setActive(list.data[0]!.id);
  }, [active, list.data]);

  // Segarkan jumlah pesan belum dibaca setelah percakapan dibuka.
  const refetchList = list.refetch;
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => void refetchList(), 600);
    return () => clearTimeout(t);
  }, [active, refetchList]);

  const select = (id: string) => {
    setActive(id);
    router.replace(`/chat?c=${id}`, { scroll: false });
  };

  const current = list.data?.find((c) => c.id === active);

  return (
    <div className="grid gap-6 lg:grid-cols-[384px_minmax(0,1fr)] lg:items-start">
      <section className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
        <h2 className="p-2 text-h3 font-semibold text-ink">Percakapan</h2>
        {list.error ? (
          <ErrorBlock message={list.error} onRetry={list.refetch} />
        ) : list.loading && !list.data ? (
          <LoadingBlock className="py-8" />
        ) : !list.data?.length ? (
          <p className="p-2 text-ink-soft">Belum ada percakapan.</p>
        ) : (
          list.data.map((c) => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => select(c.id)}
                aria-current={on ? "true" : undefined}
                className={cn(
                  "flex w-full cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                  on ? "border-primary bg-purple-tint" : "border-transparent hover:bg-page",
                )}
              >
                <InitialAvatar name={c.counselor.name} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className={cn("font-semibold", on ? "text-on-soft" : "text-ink")}>{title(c)}</span>
                  {c.lastMessage && (
                    <span className="line-clamp-2 text-small text-ink-soft">
                      {c.lastMessage.sender === "pelapor" ? "Kamu: " : ""}
                      {c.lastMessage.body}
                    </span>
                  )}
                  <span className="text-caption font-medium text-ink-soft">{waktu(c.lastMessage?.sentAt)}</span>
                </div>
                {c.unread > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-caption font-semibold text-white">{c.unread}</span>
                )}
              </button>
            );
          })
        )}
      </section>

      {current ? (
        <ChatPanel
          key={current.id}
          conversationId={current.id}
          viewer="pelapor"
          className="lg:sticky lg:top-[96px] lg:h-[calc(100dvh-128px)] lg:max-h-[800px]"
          privacyText="Terenkripsi. Hanya konselor yang kamu pilih yang bisa membaca ini."
          header={
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-3">
                <InitialAvatar name={current.counselor.name} />
                <div>
                  <p className="font-semibold text-ink">{current.counselor.name}</p>
                  <p className="text-small text-ink-soft">
                    {current.kind === "tanpa_laporan" ? `Konselor ${current.counselor.unit} · tanpa laporan` : `${current.caseCode} · ${current.counselor.unit}`}
                  </p>
                </div>
              </div>
              {current.kind === "tanpa_laporan" ? (
                <Button asChild variant="outline" size="sm" className="w-fit">
                  <Link href="/lapor/persiapan">Ingin melapor? Mulai laporan</Link>
                </Button>
              ) : (
                <Button asChild variant="outline" size="sm" className="w-fit">
                  <Link href={`/kasus/${current.caseCode}`}>Lihat status</Link>
                </Button>
              )}
            </div>
          }
          banner={
            current.kind === "tanpa_laporan" && (
              <div className="flex items-center gap-3 rounded-xl bg-ice-blue px-4 py-3 text-info">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-on-soft">
                  <IconChatHati className="size-6" />
                </span>
                <span>Kamu tidak sedang membuat laporan. Ceritakan sesuai kenyamananmu.</span>
              </div>
            )
          }
        />
      ) : (
        !list.loading && <div className="rounded-2xl border border-line bg-surface p-8 text-ink-soft">Pilih percakapan di sebelah kiri.</div>
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <div className="container-page flex flex-col gap-6 pt-8">
      <PageTitle title="Chat" />
      <Suspense fallback={<LoadingBlock />}>
        <ChatView />
      </Suspense>
    </div>
  );
}
