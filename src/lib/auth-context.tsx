import { createContext, useContext, useMemo, useCallback, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useMe, queryKeys } from "./api-hooks";
import { tokenStorage } from "./api";
import type { AuthUserDTO } from "./api-types";

interface AuthContextValue {
  user: AuthUserDTO | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  refetch: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const qc = useQueryClient();
  const hasToken = !!tokenStorage.getAccess();
  const meQuery = useMe();

  const logout = useCallback(() => {
    tokenStorage.clear();
    qc.setQueryData(queryKeys.me, null);
    qc.clear();
    if (typeof window !== "undefined") {
      window.location.assign("/login");
    }
  }, [qc]);

  const value = useMemo<AuthContextValue>(() => {
    const user = meQuery.data?.user ?? null;
    return {
      user,
      isLoading: hasToken && meQuery.isLoading,
      isAuthenticated: !!user,
      logout,
      refetch: () => {
        meQuery.refetch();
      },
    };
  }, [meQuery, hasToken, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
