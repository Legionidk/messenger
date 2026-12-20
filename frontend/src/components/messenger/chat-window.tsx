import { MessageCircle } from "lucide-react";

import type { ChatListItem as Chat } from "@/types/chat";

type ChatWindowProps = {
    chat: Chat | null;
};

export function ChatWindow({ chat }: ChatWindowProps) {
    if (!chat) {
        return (
            <section className="flex min-w-0 flex-1 flex-col items-center justify-center bg-background px-6 text-center">
                <div className="mb-6 flex size-20 items-center justify-center rounded-3xl bg-primary/10">
                    <MessageCircle className="size-10 text-primary" />
                </div>

                <h1 className="text-2xl font-semibold tracking-tight">
                    Добро пожаловать в Messenger
                </h1>

                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                    Выберите чат слева или найдите пользователя, чтобы начать
                    новую переписку.
                </p>
            </section>
        );
    }

    return (
        <section className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-16 shrink-0 items-center gap-3 border-b px-6">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                    {chat.participant.username.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                    <h2 className="truncate font-semibold">
                        {chat.participant.username}
                    </h2>
                    <p className="text-xs text-muted-foreground">Личный чат</p>
                </div>
            </header>

            <div className="flex flex-1 items-center justify-center px-6 text-center">
                <div>
                    <MessageCircle className="mx-auto mb-3 size-10 text-muted-foreground" />

                    <p className="font-medium">
                        Чат с {chat.participant.username}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                        История сообщений появится здесь.
                    </p>
                </div>
            </div>
        </section>
    );
}
