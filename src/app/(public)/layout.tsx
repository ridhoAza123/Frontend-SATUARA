import { DemoRoleSwitch, PrototypeBadge } from "@/components/layout/demo-floating";
import { EmergencyStrip } from "@/components/layout/emergency-strip";
import { Footer } from "@/components/layout/footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { LandingBumper } from "@/components/motion/landing-bumper";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Di luar <main> & template.tsx: elemen ber-transform di atasnya akan "mengurung" position: fixed. */}
      <LandingBumper />
      <EmergencyStrip />
      <SiteNavbar />
      <main>{children}</main>
      <Footer />
      <PrototypeBadge />
      <DemoRoleSwitch to="konselor" />
    </>
  );
}
