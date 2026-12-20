import { cn } from "@/lib/utils";
import type { ChatListItem as Chat } from "@/types/chat";

type ChatListItemProps = {
    chat: Chat;
    selected: boolean;
    onClick: () => void;
};

function formatTime(date: string | null) {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    const now = new Date();

    const isToday =
        value.getDate() === now.getDate() &&
        value.getMonth() === now.getMonth() &&
        value.getFullYear() === now.getFullYear();

    return isToday
        ? value.toLocaleTimeString("ru-RU", {
              hour: "2-digit",
              minute: "2-digit",
          })
        : value.toLocaleDateString("ru-RU", {
              day: "2-digit",
              month: "2-digit",
          });
}

export function ChatListItem({ chat, selected, onClick }: ChatListItemProps) {
    const username = chat.participant.username;

    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors",
                "hover:bg-accent/70",
                selected && "bg-accent",
            )}
        >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                {username.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{username}</span>

                    <span className="shrink-0 text-xs text-muted-foreground">
                        {formatTime(chat.last_message_at ?? chat.created_at)}
                    </span>
                </div>

                <p className="mt-1 truncate text-sm text-muted-foreground">
                    {chat.last_message ?? "Нет сообщений"}
                </p>
            </div>
        </button>
    );
}
