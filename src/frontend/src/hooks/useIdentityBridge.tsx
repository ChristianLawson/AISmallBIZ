import {
  InternetIdentityProvider,
  useInternetIdentity,
} from "@caffeineai/core-infrastructure";
import { type ReactNode, useEffect } from "react";

/**
 * Deferred identity bridge.
 *
 * This module is the ONLY place that statically imports the wallet/identity
 * stack (`@caffeineai/core-infrastructure` → `@icp-sdk/auth` → `@icp-sdk/core`).
 * `useAuth` dynamically imports it after the first paint, so the whole stack
 * lands in its own chunk and never enters the initial entry bundle. The
 * homepage hero, navigation, and signed-out header therefore paint before any
 * identity code is requested.
 *
 * `DeferredIdentityProvider` wraps a headless `IdentityBridge` in the real
 * `InternetIdentityProvider`. The bridge reads the identity context and reports
 * it upward through `onState`, so `AuthProvider` can expose login state without
 * ever importing the identity stack itself.
 */

export interface AuthIdentity {
  getPrincipal(): { toText(): string };
}

export interface IdentityState {
  identity: AuthIdentity | undefined;
  login: () => void;
  clear: () => void;
  loginStatus:
    | "initializing"
    | "idle"
    | "logging-in"
    | "success"
    | "loginError";
  isAuthenticated: boolean;
}

interface IdentityBridgeProps {
  onState: (state: IdentityState) => void;
}

function IdentityBridge({ onState }: IdentityBridgeProps) {
  const { identity, login, clear, loginStatus, isAuthenticated } =
    useInternetIdentity();

  useEffect(() => {
    onState({
      identity: identity as AuthIdentity | undefined,
      login: () => login(),
      clear,
      loginStatus,
      isAuthenticated,
    });
  }, [identity, login, clear, loginStatus, isAuthenticated, onState]);

  return null;
}

export interface DeferredIdentityProviderProps {
  onState: (state: IdentityState) => void;
  /**
   * The whole app subtree. Every component that calls `useActor` must render
   * inside this provider, so the subtree is passed in as children.
   */
  children?: ReactNode;
}

export default function DeferredIdentityProvider({
  onState,
  children,
}: DeferredIdentityProviderProps) {
  return (
    <InternetIdentityProvider>
      <IdentityBridge onState={onState} />
      {children}
    </InternetIdentityProvider>
  );
}
