import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Header } from "@/components/Header";
import { lazyWithIdentity } from "@/hooks/useAuth";
import { useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Suspense, useEffect } from "react";

// The footer hosts the newsletter form, which calls `useActor`. It sits below
// the fold on every route, so it is split out of the entry bundle and loaded
// only after the deferred identity provider is mounted. The fallback reserves
// its height so the swap-in causes no layout shift.
const Footer = lazyWithIdentity(() =>
  import("@/components/Footer").then((m) => ({ default: m.Footer })),
);

function ScrollToTop() {
  const location = useLocation();
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname change is the intended trigger
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);
  return null;
}

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ScrollToTop />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-indigo-600 focus:text-white focus:rounded-md focus:font-medium"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1 pt-16">
        {children}
      </main>
      <ErrorBoundary variant="inline">
        <Suspense
          fallback={<div aria-hidden="true" className="min-h-[24rem]" />}
        >
          <Footer />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
