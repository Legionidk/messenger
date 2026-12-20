import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

import type { User } from "./types/auth";
import apiClient from "./api/client";
import { ApiError } from "./api/fetcher";

const storageKey = "messenger__access_token";
const authQueryKey = ["auth", "user"] as const;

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

    const queryKey = [...authQueryKey, accessToken];

    const { data, isLoading, error, refetch } = useQuery<User>({
        queryKey,
        queryFn: () => apiClient.auth.me({ accessToken: accessToken! }),
        enabled: Boolean(accessToken),
        retry: false,
        staleTime: 5 * 60 * 1000,
    });

    const logout = () => {
        localStorage.removeItem(storageKey);
        setAccessToken(null);

        queryClient.removeQueries({
            queryKey: authQueryKey,
        });
    };

    useEffect(() => {
        if (error instanceof ApiError && error.status === 401) {
            logout();
        }
    }, [error]);

    const login = (user: User, token: string) => {
        localStorage.setItem(storageKey, token);
        setAccessToken(token);

        queryClient.setQueryData([...authQueryKey, token], user);
    };

    const ensureUser = async (): Promise<User | null> => {
        if (!accessToken) {
            return null;
        }

        try {
            const result = await refetch();

            if (result.isError) {
                if (
                    result.error instanceof ApiError &&
                    result.error.status === 401
                ) {
                    logout();
                    return null;
                }

                throw result.error;
            }

            return result.data ?? null;
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                logout();
                return null;
            }

            throw error;
        }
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
