import { useMemo, useState } from "react";
import {
    LogOut,
    MessageCircle,
    MessagesSquare,
    Search,
} from "lucide-react";

import { useAuth } from "@/auth";
import { Button } from "@/components/ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import type { ChatListItem as Chat } from "@/types/chat";

import { ChatList } from "./chat-list";
import { UserSearchDialog } from "./user-search-dialog";

type ChatSidebarProps = {
    chats: Chat[];
    selectedChatId: number | null;
    isLoading: boolean;
    error: boolean;
    onSelectChat: (chat: Chat) => void;
    onRefresh: () => void;
    onLogout: () => void;
    onChatCreated: (chatId: number) => void;
};

export function ChatSidebar({
    chats,
    selectedChatId,
    isLoading,
    error,
    onSelectChat,
    onRefresh,
    onLogout,
    onChatCreated,
}: ChatSidebarProps) {
    const auth = useAuth();
    const [search, setSearch] = useState("");

    const filteredChats = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return chats;

        return chats.filter((chat) =>
            chat.participant.username.toLowerCase().includes(query),
        );
    }, [chats, search]);

    return (
        <aside className="flex h-full w-full max-w-[360px] shrink-0 flex-col border-r bg-card">
            <header className="flex h-16 shrink-0 items-center justify-between px-5">
                <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <MessageCircle className="size-5" />
                    </div>

                    <span className="text-lg font-semibold tracking-tight">
                        Messenger
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    <UserSearchDialog
                        accessToken={auth.accessToken!}
                        onChatCreated={onChatCreated}
                    />

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onRefresh}
                        title="Обновить список чатов"
                    >
                        <MessagesSquare className="size-5" />
                    </Button>
                </div>
            </header>

            <Separator />

            <div className="px-4 py-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Поиск чатов..."
                        className="pl-9"
                    />
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3">
                <div className="mb-3 px-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Все чаты
                    </h2>
                </div>

                <ChatList
                    chats={filteredChats}
                    selectedChatId={selectedChatId}
                    search={search}
                    isLoading={isLoading}
                    error={error}
                    onSelect={onSelectChat}
                    onRetry={onRefresh}
                />
            </div>

            <Separator />

            <footer className="flex shrink-0 items-center gap-3 p-4">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                    {auth.user?.username.charAt(0).toUpperCase() ?? "?"}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                        {auth.user?.username ?? "Пользователь"}
                    </p>
                    <p className="text-xs text-muted-foreground">В сети</p>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    title="Выйти"
                    onClick={onLogout}
                >
                    <LogOut className="size-5" />
                </Button>
            </footer>
        </aside>
    );
}
