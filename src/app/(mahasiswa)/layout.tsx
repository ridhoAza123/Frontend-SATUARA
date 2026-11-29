import { DemoRoleSwitch, PrototypeBadge } from "@/components/layout/demo-floating";
import { EmergencyStrip } from "@/components/layout/emergency-strip";
import { StudentNavbar } from "@/components/layout/navbars";

export default function MahasiswaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <EmergencyStrip />
      <StudentNavbar />
      <main className="pb-24">{children}</main>
      <PrototypeBadge />
      <DemoRoleSwitch to="konselor" />
    </>
  );
}
