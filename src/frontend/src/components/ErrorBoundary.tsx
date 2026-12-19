import { Component, type ErrorInfo, type ReactNode } from "react";

/**
 * App-defined error boundary.
 *
 * It keeps the site recoverable when something unexpected fails while
 * rendering: visitors see a clear message and a reload button instead of an
 * unusable page. It deliberately avoids heavy imports so it can live in the
 * entry chunk.
 */

type FallbackVariant = "page" | "inline";

interface ErrorFallbackProps {
  variant?: FallbackVariant;
}

export function ErrorFallback({ variant = "page" }: ErrorFallbackProps) {
  const isPage = variant === "page";
  return (
    <div
      role="alert"
      data-ocid="error_state"
      className={
        isPage
          ? "flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background px-6 py-16 text-center"
          : "flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card px-6 py-8 text-center"
      }
    >
      <h2
        className={
          isPage
            ? "font-display text-2xl font-bold tracking-tight text-foreground"
            : "font-display text-lg font-bold text-foreground"
        }
      >
        This part of the page could not load
      </h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        Something unexpected happened, but your information is safe. Please
        reload the page to try again. If the problem continues, come back in a
        few minutes.
      </p>
      <button
        type="button"
        data-ocid="error_state.reload_button"
        onClick={() => window.location.reload()}
        className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Reload page
      </button>
    </div>
  );
}

/** Used as the router default error component for route level failures. */
export function RouteErrorFallback() {
  return <ErrorFallback variant="page" />;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  variant?: FallbackVariant;
  /**
   * Custom fallback. Pass `null` to fail silently for headless helpers that
   * the visitor never sees.
   */
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, info.componentStack);
    // Make sure the loading splash never covers the recovery message.
    document.getElementById("aisb-loading")?.remove();
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) return this.props.fallback;
      return <ErrorFallback variant={this.props.variant ?? "page"} />;
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
