"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LOGIN_PATH = "/login";

export function PasswordGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    if (pathname === LOGIN_PATH) {
      setAuthenticated(true);
      return;
    }
    const flag = sessionStorage.getItem("site_authenticated");
    setAuthenticated(flag === "1");
  }, [pathname]);

  useEffect(() => {
    if (authenticated === false && pathname !== LOGIN_PATH) {
      router.replace(`${LOGIN_PATH}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [authenticated, pathname, router]);

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-8 w-8 animate-pulse border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  if (pathname === LOGIN_PATH) {
    return <>{children}</>;
  }

  if (!authenticated) {
    return null;
  }

  return <>{children}</>;
}
