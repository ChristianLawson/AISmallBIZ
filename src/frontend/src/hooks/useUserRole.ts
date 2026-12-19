import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

/**
 * Resolves the signed-in caller's role from the backend.
 *
 * This module is the ONLY auth path that pulls the wallet/backend/identity
 * stack (`@/backend` → `@dfinity/*` → `@caffeineai/object-storage`). It is
 * loaded lazily by `useAuth` via a dynamic import so that stack lands in its
 * own chunk and never enters the initial entry bundle. Anonymous visitors
 * never trigger the import at all.
 *
 * `UserRole` is mirrored here as a local string union (matching the backend
 * enum values) so this module does not statically import `@/types`, which
 * would re-export the whole `@/backend` surface.
 */

export type UserRoleValue = "admin" | "user" | "guest";

export function useUserRole(
  identityText: string | undefined,
  isAuthenticated: boolean,
) {
  const { actor, isFetching } = useActor(createActor);

  const { data: role } = useQuery({
    queryKey: ["auth", "role", identityText],
    queryFn: async (): Promise<UserRoleValue> => {
      if (!actor) return "guest";
      try {
        return (await actor.getCallerUserRole()) as UserRoleValue;
      } catch {
        return "guest";
      }
    },
    enabled: !!actor && !isFetching && isAuthenticated,
  });

  return role ?? "guest";
}

export interface RoleResolverProps {
  identityText: string | undefined;
  onRole: (role: UserRoleValue) => void;
}

/**
 * Headless component that resolves the caller's role and reports it upward.
 * Mounted only for authenticated visitors, so the actor stack is never
 * requested for anonymous page loads.
 */
export function RoleResolver({ identityText, onRole }: RoleResolverProps) {
  const role = useUserRole(identityText, true);
  useEffect(() => {
    onRole(role);
  }, [role, onRole]);
  return null;
}
