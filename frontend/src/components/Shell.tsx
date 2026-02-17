"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  );
}
