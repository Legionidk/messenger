import { createContext, useContext, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

import * as types from "./types/auth";
import apiClient from "./api/client";

const storageKey = "messenger__access_token";
const authQueryKey = ["auth", "user"] as const;

type User = types.User;

export type AuthState = {
    accessToken: string | null;
    user: User | null;
    isLoading: boolean;
    login: (user: User, accessToken: string) => void;
    logout: () => void;
    ensureUser: () => Promise<User | null>;
};

type AuthProviderProps = {
    children: ReactNode;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
    const queryClient = useQueryClient();

    const [accessToken, setAccessToken] = useState<string | null>(() =>
        localStorage.getItem(storageKey),
    );

    const { data, isLoading } = useQuery({
        queryKey: [...authQueryKey, accessToken],
        queryFn: () => apiClient.auth.me({ accessToken: accessToken! }),
        enabled: Boolean(accessToken),
        retry: false,
    });

    const login = (user: User, accessToken: string) => {
        localStorage.setItem(storageKey, accessToken);
        setAccessToken(accessToken);

        queryClient.setQueryData([...authQueryKey, accessToken], { user });
    };

    const logout = () => {
        localStorage.removeItem(storageKey);
        setAccessToken(null);

        queryClient.removeQueries({
            queryKey: authQueryKey,
        });
    };

    const ensureUser = async (): Promise<User | null> => {
        if (!accessToken) {
            return null;
        }

        const result = await queryClient.query({
            queryKey: [...authQueryKey, accessToken],
            queryFn: () => apiClient.auth.me({ accessToken }),
            staleTime: "static",
        });

        return result;
    };

    return (
        <AuthContext.Provider
            value={{
                accessToken,
                user: data ?? null,
                isLoading: Boolean(accessToken) && isLoading,
                login,
                logout,
                ensureUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}
