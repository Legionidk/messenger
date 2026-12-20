import { MessageSquare } from "lucide-react";

import type { ChatListItem as Chat } from "@/types/chat";
import { ChatListItem } from "./chat-list-item";

type ChatListProps = {
    chats: Chat[];
    selectedChatId: number | null;
    search: string;
    isLoading: boolean;
    error: boolean;
    onSelect: (chat: Chat) => void;
    onRetry: () => void;
};

export function ChatList({
    chats,
    selectedChatId,
    search,
    isLoading,
    error,
    onSelect,
    onRetry,
}: ChatListProps) {
    if (isLoading) {
        return (
            <div className="space-y-3 px-2">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="flex animate-pulse items-center gap-3 p-3"
                    >
                        <div className="size-11 rounded-full bg-muted" />
                        <div className="flex-1 space-y-2">
                            <div className="h3 w-1/3 rounded bg-muted" />
                            <div className="h3 w-1/3 rounded bg-muted" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="px-4 py-8 text-center">
                <p className="text-sm text-destructive">
                    Не удалось загрузить чаты.
                </p>

                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-2 text-sm text-primary hover:underline"
                >
                    Попробовать снова
                </button>
            </div>
        );
    }

    if (chats.length === 0) {
        return (
            <div className="flex flex-col items-center px-4 py-12 text-center">
                <MessageSquare className="mb-3 size-8 text-muted-foreground" />

                <p className="font-medium">
                    {search ? "Ничего не найдено" : "Пока нет чатов"}
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                    {search
                        ? "Попробуйте изменить поисковый запрос."
                        : "Найдите пользователя и начните общение."}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-1">
            {chats.map((chat) => (
                <ChatListItem
                    key={chat.id}
                    chat={chat}
                    selected={selectedChatId === chat.id}
                    onClick={() => onSelect(chat)}
                />
            ))}
        </div>
    );
}
