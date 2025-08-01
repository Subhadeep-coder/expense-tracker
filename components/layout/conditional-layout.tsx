"use client";

import { usePathname } from "next/navigation";
import { MainLayout } from "@/components/layout/main-layout";

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const authRoutes = ["/auth"];

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  if (isAuthRoute) {
    return <>{children}</>;
  }

  return <MainLayout>{children}</MainLayout>;
}
