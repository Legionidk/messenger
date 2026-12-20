import { useEffect, useRef, useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/auth";
import { ApiError } from "@/api/fetcher";
import apiClient from "@/api/client";
import type {
    ChatListItem,
    Message,
    NewMessageNotification,
    ReadReceiptNotification,
} from "@/types/chat";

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

function getNotificationsWebSocketUrl(accessToken: string) {
    const baseUrl = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

    const url = new URL("/ws/notifications", baseUrl);

    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    url.searchParams.set("token", accessToken);

    return url.toString();
}

function isNewMessageNotification(
    value: unknown,
): value is NewMessageNotification {
    return (
        typeof value === "object" &&
        value !== null &&
        "type" in value &&
        value.type === "new_message" &&
        "chat_id" in value &&
        typeof value.chat_id === "number" &&
        "message" in value &&
        typeof value.message === "object" &&
        value.message !== null
    );
}

function isReadReceiptNotification(
    value: unknown,
): value is ReadReceiptNotification {
    return (
        typeof value === "object" &&
        value !== null &&
        "type" in value &&
        value.type === "read_receipt" &&
        "chat_id" in value &&
        typeof value.chat_id === "number" &&
        "user_id" in value &&
        typeof value.user_id === "number" &&
        "last_read_message_id" in value &&
        typeof value.last_read_message_id === "number"
    );
}

function RouteComponent() {
    const auth = useAuth();
    const navigate = Route.useNavigate();
    const queryClient = useQueryClient();

    const [selectedChat, setSelectedChat] = useState<ChatListItem | null>(null);

    const selectedChatIdRef = useRef<number | null>(null);

    useEffect(() => {
        selectedChatIdRef.current = selectedChat?.id ?? null;
    }, [selectedChat?.id]);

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

    useEffect(() => {
        if (!auth.accessToken || !auth.user) return;

        const accessToken = auth.accessToken;
        const currentUserId = auth.user.id;

        const socket = new WebSocket(getNotificationsWebSocketUrl(accessToken));

        socket.onmessage = (event) => {
            let data: unknown;

            try {
                data = JSON.parse(event.data);
            } catch {
                return;
            }

            if (isNewMessageNotification(data)) {
                const { chat_id: chatId, message } = data;
                const isSelectedChat = selectedChatIdRef.current === chatId;

                queryClient.setQueryData<ChatListItem[]>(
                    ["chats", accessToken],
                    (previousChats) => {
                        if (!previousChats) return previousChats;

                        const updatedChats = previousChats.map((chat) => {
                            if (chat.id !== chatId) return chat;

                            const isIncoming =
                                message.sender.id !== currentUserId;

                            return {
                                ...chat,
                                last_message: message.content,
                                last_message_at: message.created_at,
                                unread_count: isSelectedChat
                                    ? 0
                                    : chat.unread_count + (isIncoming ? 1 : 0),
                            };
                        });

                        return updatedChats.sort((a, b) => {
                            const dateA = new Date(
                                a.last_message_at ?? a.created_at,
                            ).getTime();

                            const dateB = new Date(
                                b.last_message_at ?? b.created_at,
                            ).getTime();

                            return dateB - dateA;
                        });
                    },
                );

                if (isSelectedChat) {
                    void apiClient.chats
                        .markRead({
                            accessToken,
                            chatId,
                        })
                        .then(() =>
                            queryClient.invalidateQueries({
                                queryKey: ["chats", accessToken],
                            }),
                        )
                        .catch(() => {
                            queryClient.invalidateQueries({
                                queryKey: ["chats", accessToken],
                            });
                        });
                }

                return;
            }

            if (isReadReceiptNotification(data)) {
                const { chat_id: chatId, user_id, last_read_message_id } = data;

                if (user_id === currentUserId) return;

                queryClient.setQueryData<Message[]>(
                    ["chats", chatId, "messages"],
                    (previousMessages) => {
                        if (!previousMessages) return previousMessages;

                        return previousMessages.map((message) => {
                            if (
                                message.sender.id === currentUserId &&
                                message.id <= last_read_message_id
                            ) {
                                return {
                                    ...message,
                                    is_read: true,
                                };
                            }

                            return message;
                        });
                    },
                );
            }
        };

        return () => {
            socket.close();
        };
    }, [auth.accessToken, auth.user?.id, queryClient]);

    useEffect(() => {
        if (!auth.accessToken || !selectedChat?.id) return;

        const accessToken = auth.accessToken;
        const chatId = selectedChat.id;

        queryClient.setQueryData<ChatListItem[]>(
            ["chats", accessToken],
            (previousChats) =>
                previousChats?.map((chat) =>
                    chat.id === chatId ? { ...chat, unread_count: 0 } : chat,
                ),
        );

        void apiClient.chats
            .markRead({
                accessToken,
                chatId,
            })
            .then(() =>
                queryClient.invalidateQueries({
                    queryKey: ["chats", accessToken],
                }),
            )
            .catch(() => {
                queryClient.invalidateQueries({
                    queryKey: ["chats", accessToken],
                });
            });
    }, [selectedChat?.id, auth.accessToken, queryClient]);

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
