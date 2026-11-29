"use client";

import { useSession } from "@/hooks/use-session";
import { PublicNavbar, StudentNavbar } from "./navbars";

/** Halaman publik (landing, panduan) memakai navbar melayang; navbar mahasiswa bila pengguna sudah login. */
export function SiteNavbar() {
  const { user } = useSession();
  return user?.role === "mahasiswa" ? <StudentNavbar floating /> : <PublicNavbar floating />;
}
