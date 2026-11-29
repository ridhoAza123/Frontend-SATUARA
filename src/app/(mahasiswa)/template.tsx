import { PageTransition } from "@/components/motion/reveal";

/** template.tsx dipasang ulang di setiap navigasi → animasi masuk halaman. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
