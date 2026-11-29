import { Badge } from "@/components/ui/badge";

/** Penanda fitur yang belum dibuat agar tidak terbaca sebagai sudah jadi (PRD K). */
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div className="mx-auto flex max-w-[1104px] flex-col gap-6">
      <h1 className="text-h1 font-bold text-ink">{title}</h1>
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-soft-purple bg-surface p-8">
        <Badge variant="menunggu">Rencana · belum ada di prototipe</Badge>
        <p className="text-ink-soft">{description}</p>
      </div>
    </div>
  );
}
