import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, MessageCircle, Send, Wifi, WifiOff } from "lucide-react";

import apiClient from "@/api/client";
import { ApiError } from "@/api/fetcher";
import { useAuth } from "@/auth";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";

import type {
    ChatListItem as Chat,
    IncomingWebSocketMessage,
    Message,
    WebSocketErrorMessage,
} from "@/types/chat";

import { MessageItem } from "./message-item";

type ChatWindowProps = {
    chat: Chat | null;
};

const apiBaseUrl = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

function getWebSocketUrl(chatId: number, accessToken: string) {
    const url = new URL(`/ws/chats/${chatId}`, apiBaseUrl);

    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    url.searchParams.set("token", accessToken);

    return url.toString();
}

function isIncomingMessage(value: unknown): value is IncomingWebSocketMessage {
    return (
        typeof value === "object" &&
        value !== null &&
        "type" in value &&
        value.type === "message"
    );
}

function isWebSocketError(value: unknown): value is WebSocketErrorMessage {
    return (
        typeof value === "object" &&
        value !== null &&
        "type" in value &&
        value.type === "error" &&
        "detail" in value &&
        typeof value.detail === "string"
    );
}

function WelcomeScreen() {
    return (
        <section className="flex min-w-0 flex-1 flex-col items-center justify-center bg-background px-6 text-center">
            <div className="mb-6 flex size-20 items-center justify-center rounded-3xl bg-primary/10">
                <MessageCircle className="size-10 text-primary" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight">
                Добро пожаловать в Messenger
            </h1>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Выберите чат слева или найдите пользователя, чтобы начать новую
                переписку.
            </p>
        </section>
    );
}

export function ChatWindow({ chat }: ChatWindowProps) {
    const auth = useAuth();
    const queryClient = useQueryClient();

    const [messageText, setMessageText] = useState("");
    const [connectionStatus, setConnectionStatus] = useState<
        "connecting" | "connected" | "disconnected"
    >("disconnected");
    const [socketError, setSocketError] = useState<string | null>(null);

    const socketRef = useRef<WebSocket | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const accessToken = auth.accessToken;

    const {
        data: messages = [],
        isPending,
        error,
        refetch,
    } = useQuery({
        queryKey: ["chats", chat?.id, "messages"],
        queryFn: () =>
            apiClient.chats.messages({
                accessToken: accessToken!,
                chatId: chat!.id,
            }),
        enabled: Boolean(chat && accessToken),
        retry: false,
    });

    useEffect(() => {
        if (!chat || !accessToken) {
            setConnectionStatus("disconnected");
            return;
        }

        const socket = new WebSocket(getWebSocketUrl(chat.id, accessToken));

        socketRef.current = socket;
        setConnectionStatus("connecting");
        setSocketError(null);

        socket.onopen = () => {
            setConnectionStatus("connected");
        };

        socket.onmessage = (event) => {
            try {
                const data: unknown = JSON.parse(event.data);

                if (isWebSocketError(data)) {
                    setSocketError(data.detail);
                    return;
                }

                if (!isIncomingMessage(data)) {
                    return;
                }

                const incomingMessage: Message = {
                    id: data.id,
                    content: data.content,
                    created_at: data.created_at,
                    sender: data.sender,
                    is_read: false,
                };

                queryClient.setQueryData<Message[]>(
                    ["chats", chat.id, "messages"],
                    (currentMessages = []) => {
                        if (
                            currentMessages.some(
                                (message) => message.id === incomingMessage.id,
                            )
                        ) {
                            return currentMessages;
                        }

                        return [...currentMessages, incomingMessage];
                    },
                );

                queryClient.invalidateQueries({
                    queryKey: ["chats", accessToken],
                });
            } catch {
                setSocketError("Не удалось обработать сообщение сервера.");
            }
        };

        socket.onerror = () => {
            setConnectionStatus("disconnected");
        };

        socket.onclose = () => {
            setConnectionStatus("disconnected");

            if (socketRef.current === socket) {
                socketRef.current = null;
            }
        };

        return () => {
            socket.close();

            if (socketRef.current === socket) {
                socketRef.current = null;
            }
        };
    }, [chat?.id, accessToken, queryClient]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages]);

    useEffect(() => {
        setMessageText("");
        setSocketError(null);
    }, [chat?.id]);

    const sendMessage = (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        const content = messageText.trim();
        const socket = socketRef.current;

        if (!content || !socket || socket.readyState !== WebSocket.OPEN) {
            return;
        }

        socket.send(JSON.stringify({ content }));
        setMessageText("");
    };

    const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();

            const form = event.currentTarget.form;

            if (form) {
                form.requestSubmit();
            }
        }
    };

    if (!chat) {
        return <WelcomeScreen />;
    }

    const isConnected = connectionStatus === "connected";
    const canSend = isConnected && messageText.trim().length > 0;

    return (
        <section className="flex min-w-0 flex-1 flex-col bg-background">
            <header className="flex h-16 shrink-0 items-center gap-3 border-b px-6">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                    {chat.participant.username.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold">
                        {chat.participant.username}
                    </h2>

                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {isConnected ? (
                            <>
                                <Wifi className="size-3 text-green-500" />
                                <span>В сети</span>
                            </>
                        ) : connectionStatus === "connecting" ? (
                            <>
                                <LoaderCircle className="size-3 animate-spin" />
                                <span>Подключение...</span>
                            </>
                        ) : (
                            <>
                                <WifiOff className="size-3 text-destructive" />
                                <span>Нет соединения</span>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <ScrollArea className="min-h-0 flex-1">
                <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-3 px-6 py-6">
                    {isPending && (
                        <div className="flex flex-1 items-center justify-center gap-2 text-sm text-muted-foreground">
                            <LoaderCircle className="size-4 animate-spin" />
                            Загружаем историю сообщений...
                        </div>
                    )}

                    {!isPending && error && (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                            <p className="text-sm text-destructive">
                                {error instanceof ApiError
                                    ? error.message
                                    : "Не удалось загрузить сообщения."}
                            </p>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => refetch()}
                            >
                                Повторить
                            </Button>
                        </div>
                    )}

                    {!isPending && !error && messages.length === 0 && (
                        <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
                            <MessageCircle className="mb-3 size-10 text-muted-foreground" />

                            <p className="font-medium">Пока нет сообщений</p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Отправьте первое сообщение!
                            </p>
                        </div>
                    )}

                    {!isPending &&
                        !error &&
                        messages.map((message) => (
                            <MessageItem
                                key={message.id}
                                message={message}
                                isOwn={message.sender.id === auth.user?.id}
                            />
                        ))}

                    <div ref={messagesEndRef} />
                </div>
            </ScrollArea>

            {socketError && (
                <div className="border-t px-6 py-2 text-center text-xs text-destructive">
                    {socketError}
                </div>
            )}

            <form
                onSubmit={sendMessage}
                className="shrink-0 border-t bg-card/50 p-4"
            >
                <div className="mx-auto flex max-w-4xl items-end gap-3">
                    <Textarea
                        value={messageText}
                        onChange={(event) => setMessageText(event.target.value)}
                        onKeyDown={handleInputKeyDown}
                        placeholder={
                            isConnected
                                ? "Напишите сообщение..."
                                : "Ожидаем подключения..."
                        }
                        disabled={!isConnected}
                        rows={1}
                        className="max-h-36 min-h-11 resize-none"
                    />

                    <Button
                        type="submit"
                        size="icon"
                        disabled={!canSend}
                        title="Отправить сообщение"
                    >
                        <Send className="size-4" />
                    </Button>
                </div>

                <p className="mx-auto mt-2 max-w-4xl text-xs text-muted-foreground">
                    Enter — отправить, Shift + Enter — новая строка
                </p>
            </form>
        </section>
    );
}
