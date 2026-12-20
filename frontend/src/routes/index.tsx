import { useEffect, useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/auth";
import { ApiError } from "@/api/fetcher";
import apiClient from "@/api/client";
import type { ChatListItem } from "@/types/chat";

import { ChatSidebar } from "@/components/messenger/chat-sidebar";
import { ChatWindow } from "@/components/messenger/chat-window";

export const Route = createFileRoute("/")({
    component: RouteComponent,

    beforeLoad: async ({ context }) => {
        const user = await context.auth.ensureUser();

        if (!user) {
            throw redirect({ to: "/login" });
        }
    },
});

function RouteComponent() {
    const auth = useAuth();
    const navigate = Route.useNavigate();

    const [selectedChat, setSelectedChat] = useState<ChatListItem | null>(null);

    const {
        data: chats = [],
        isPending,
        error,
        refetch,
    } = useQuery({
        queryKey: ["chats", auth.accessToken],
        queryFn: () =>
            apiClient.chats.list({
                accessToken: auth.accessToken!,
            }),
        enabled: Boolean(auth.accessToken),
        retry: false,
    });

    useEffect(() => {
        if (error instanceof ApiError && error.status === 401) {
            auth.logout();
            navigate({ to: "/login" });
        }
    }, [error, auth.logout, navigate]);

    const handleLogout = () => {
        auth.logout();
        navigate({ to: "/login" });
    };

    const handleChatCreated = async (chatId: number) => {
        const result = await refetch();

        const createdChat = result.data?.find((chat) => chat.id === chatId);

        if (createdChat) {
            setSelectedChat(createdChat);
        }
    };

    return (
        <main className="flex h-dvh overflow-hidden bg-background">
            <ChatSidebar
                chats={chats}
                selectedChatId={selectedChat?.id ?? null}
                isLoading={isPending}
                error={Boolean(error)}
                onSelectChat={setSelectedChat}
                onRefresh={() => refetch()}
                onLogout={handleLogout}
                onChatCreated={handleChatCreated}
            />

            <ChatWindow chat={selectedChat} />
        </main>
    );
}
