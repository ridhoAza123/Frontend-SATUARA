import { ReportDraftProvider } from "@/components/report/report-draft-context";

export default function LaporLayout({ children }: { children: React.ReactNode }) {
  return <ReportDraftProvider>{children}</ReportDraftProvider>;
}
