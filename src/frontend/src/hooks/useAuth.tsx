import { ErrorBoundary } from "@/components/ErrorBoundary";
import type { AuthIdentity, IdentityState } from "@/hooks/useIdentityBridge";
import {
  type ComponentType,
  type ReactNode,
  createContext,
  lazy,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * Lightweight auth layer.
 *
 * This module deliberately has NO static import of the wallet/identity stack.
 * `AuthProvider` renders its children immediately with signed-out defaults, so
 * the homepage hero, navigation, and header paint before any identity code is
 * requested. After the first paint it dynamically imports the identity bridge
 * (`@/hooks/useIdentityBridge`), which mounts the real `InternetIdentityProvider`
 * and reports identity/login state back up through `onState`.
 *
 * The caller's role (which needs a backend round trip) is resolved even later:
 * the actor-backed `useUserRole` module is dynamically imported and mounted only
 * once the visitor is authenticated. Anonymous visitors render the correct
 * signed-out UI with zero backend work on load.
 *
 * `UserRole` is mirrored here as a string union (matching the backend enum
 * values) so this module never statically imports `@/backend`.
 */

export type UserRoleValue = "admin" | "user" | "guest";

type RoleReporter = (role: UserRoleValue) => void;

interface RoleResolverProps {
  identityText: string | undefined;
  onRole: RoleReporter;
}

// Loaded on demand — this dynamic import is what keeps `@/backend` and the
// `@dfinity/*` stack out of the initial bundle.
let roleResolverPromise: Promise<{
  default: ComponentType<RoleResolverProps>;
}> | null = null;

function loadRoleResolver() {
  if (!roleResolverPromise) {
    roleResolverPromise = import("@/hooks/useUserRole").then((mod) => ({
      default: mod.RoleResolver,
    }));
  }
  return roleResolverPromise;
}

// Loaded on demand after first paint — this dynamic import is what keeps the
// wallet/identity stack out of the initial bundle.
interface IdentityProviderProps {
  onState: (state: IdentityState) => void;
  children?: ReactNode;
}

let identityBridgePromise: Promise<{
  default: ComponentType<IdentityProviderProps>;
}> | null = null;

function loadIdentityBridge() {
  if (!identityBridgePromise) {
    identityBridgePromise = import("@/hooks/useIdentityBridge")
      .then((mod) => ({
        default: mod.default,
      }))
      .catch((error: unknown) => {
        // Allow a later retry and keep the public site usable when signed out.
        identityBridgePromise = null;
        throw error;
      });
  }
  return identityBridgePromise;
}

/**
 * Settles once the deferred `InternetIdentityProvider` subtree has committed.
 * Any module that calls `useActor` must only be loaded after this resolves,
 * because `useActor` throws outside the provider. Lazy actor-backed routes and
 * widgets await it before importing their chunk.
 */
let resolveIdentityReady: () => void = () => {};
let rejectIdentityReady: (error: unknown) => void = () => {};
const identityReadyPromise = new Promise<void>((resolve, reject) => {
  resolveIdentityReady = resolve;
  rejectIdentityReady = reject;
});
// Avoid unhandled rejection noise when nothing is waiting yet.
identityReadyPromise.catch(() => {});

export function whenIdentityReady(): Promise<void> {
  return identityReadyPromise;
}

/**
 * Lazy-loads an actor-backed module only after the identity provider is
 * mounted, so its `useActor` calls always run inside the provider subtree.
 */
export function lazyWithIdentity<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
) {
  return lazy<T>(() =>
    whenIdentityReady()
      .then(() => factory())
      .then((mod) => ({ default: withIdentityGuard(mod.default) })),
  );
}

/**
 * True only for components rendered inside the committed
 * `InternetIdentityProvider` subtree.
 */
const ProviderMountedContext = createContext(false);

export function useProviderMounted(): boolean {
  return useContext(ProviderMountedContext);
}

/**
 * Wraps an actor-backed component so it renders nothing until it sits inside
 * the mounted identity provider. This keeps a stray early render from calling
 * `useActor` outside the provider and crashing the page. Works for pages and
 * widgets alike.
 */
export function withIdentityGuard<T extends ComponentType<any>>(
  Component: T,
): T {
  const Inner = Component as ComponentType<Record<string, unknown>>;
  function IdentityGuarded(props: Record<string, unknown>) {
    const mounted = useContext(ProviderMountedContext);
    if (!mounted) return null;
    return <Inner {...props} />;
  }
  return IdentityGuarded as unknown as T;
}

/**
 * Rendered INSIDE the identity provider. Flags the subtree as mounted and
 * settles `identityReady` only once the provider has truly committed.
 */
function IdentityMountMarker({ children }: { children: ReactNode }) {
  useEffect(() => {
    resolveIdentityReady();
  }, []);
  return (
    <ProviderMountedContext.Provider value={true}>
      {children}
    </ProviderMountedContext.Provider>
  );
}

interface AuthContextValue {
  identity: AuthIdentity | undefined;
  login: () => void;
  logout: () => void;
  loginStatus: IdentityState["loginStatus"];
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  role: UserRoleValue;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SIGNED_OUT_DEFAULTS: AuthContextValue = {
  identity: undefined,
  login: () => {},
  logout: () => {},
  loginStatus: "idle",
  isAuthenticated: false,
  isAdmin: false,
  isUser: false,
  role: "guest",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [identityState, setIdentityState] = useState<IdentityState | null>(
    null,
  );
  const [role, setRole] = useState<UserRoleValue>("guest");
  const [RoleResolver, setRoleResolver] =
    useState<ComponentType<RoleResolverProps> | null>(null);
  const [IdentityProvider, setIdentityProvider] =
    useState<ComponentType<IdentityProviderProps> | null>(null);

  // Defer the identity stack until after the first paint so it never blocks the
  // initial render. requestIdleCallback keeps it off the critical path; the
  // timeout fallback covers browsers without it.
  useEffect(() => {
    let cancelled = false;
    const schedule =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback
        : (cb: () => void) => window.setTimeout(cb, 200);
    const handle = schedule(() => {
      // Retry the dynamic import once before giving up on the identity stack.
      loadIdentityBridge()
        .catch(() => loadIdentityBridge())
        .then((mod) => {
          if (!cancelled) setIdentityProvider(() => mod.default);
        })
        .catch((error: unknown) => {
          rejectIdentityReady(error);
        });
    });
    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(handle as number);
      } else {
        window.clearTimeout(handle as number);
      }
    };
  }, []);

  const isAuthenticated = identityState?.isAuthenticated ?? false;
  const identity = identityState?.identity;
  const identityText = identity?.getPrincipal().toText();

  // Resolve the caller's role only once authenticated, and only after the
  // identity stack has reported a real session.
  useEffect(() => {
    if (!isAuthenticated) {
      setRole("guest");
      setRoleResolver(null);
      return;
    }
    let cancelled = false;
    loadRoleResolver()
      .then((mod) => {
        if (!cancelled) setRoleResolver(() => mod.default);
      })
      .catch(() => {
        // Fall back to the guest role if the resolver chunk fails to load.
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const isAdmin = role === "admin";
  const isUser = role === "user" || isAdmin;

  const value = useMemo<AuthContextValue>(
    () => ({
      identity,
      login: identityState?.login ?? SIGNED_OUT_DEFAULTS.login,
      logout: identityState?.clear ?? SIGNED_OUT_DEFAULTS.logout,
      loginStatus: identityState?.loginStatus ?? "idle",
      isAuthenticated,
      isAdmin,
      isUser,
      role,
    }),
    [identity, identityState, isAuthenticated, isAdmin, isUser, role],
  );

  // Everything that may call `useActor` (routed app, newsletter forms, footer,
  // guides, and the role resolver) must render inside the identity provider.
  // Before the provider chunk arrives the same subtree renders directly with
  // signed-out defaults, so the first paint is never blocked.
  const content = (
    <>
      {isAuthenticated && RoleResolver ? (
        <ErrorBoundary fallback={null}>
          <RoleResolver identityText={identityText} onRole={setRole} />
        </ErrorBoundary>
      ) : null}
      {children}
    </>
  );

  return (
    <AuthContext.Provider value={value}>
      {IdentityProvider ? (
        <IdentityProvider onState={setIdentityState}>
          <IdentityMountMarker>{content}</IdentityMountMarker>
        </IdentityProvider>
      ) : (
        content
      )}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  // Return signed-out defaults when no provider is present instead of throwing,
  // so components can render before the auth layer is mounted.
  return ctx ?? SIGNED_OUT_DEFAULTS;
}
