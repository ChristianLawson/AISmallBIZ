import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthProvider } from "@/hooks/useAuth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { type ReactNode, useEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

BigInt.prototype.toJSON = function () {
  return this.toString();
};

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

// Created once at module scope so the same QueryClient instance is reused
// across the entire app tree (including RouterProvider and all routes).
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Removes the inline branded loading screen from index.html only after React
 * has committed its first render. Running this in an effect (rather than
 * synchronously before createRoot) guarantees the splash stays visible until
 * the app is actually ready to paint, so users never see a blank screen while
 * the first route chunk resolves.
 */
function SplashRemover() {
  useEffect(() => {
    const loadingEl = document.getElementById("aisb-loading");
    if (loadingEl) {
      loadingEl.remove();
    }
  }, []);
  return null;
}

function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary variant="page">
          <AuthProvider>{children}</AuthProvider>
        </ErrorBoundary>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Providers>
    <SplashRemover />
    <App />
  </Providers>,
);
