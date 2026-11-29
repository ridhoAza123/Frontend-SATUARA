import type { Metadata } from "next";
import { CounselorShell } from "@/components/layout/counselor-shell";

export const metadata: Metadata = { title: "Konselor" };

export default function KonselorLayout({ children }: { children: React.ReactNode }) {
  return <CounselorShell>{children}</CounselorShell>;
}
