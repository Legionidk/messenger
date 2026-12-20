import { Check, CheckCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Message } from "@/types/chat";

type MessageItemProps = {
    message: Message;
    isOwn: boolean;
};

function formatMessageTime(date: string) {
    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "";
    }

    return value.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function MessageItem({ message, isOwn }: MessageItemProps) {
    return (
        <div
            className={cn(
                "flex w-full",
                isOwn ? "justify-end" : "justify-start",
            )}
        >
            <div
                className={cn(
                    "max-w-[75%] min-w-0 rounded-2xl px-4 py-2.5 shadow-sm",
                    isOwn
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm bg-card",
                )}
            >
                {!isOwn && (
                    <p className="mb-1 text-xs font-semibold text-primary">
                        {message.sender.username}
                    </p>
                )}

                <p className="whitespace-pre-wrap break-words text-sm">
                    {message.content}
                </p>

                <div
                    className={cn(
                        "mt-1 flex items-center justify-end gap-1",
                        "text-[10px]",
                        isOwn
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground",
                    )}
                >
                    <span>{formatMessageTime(message.created_at)}</span>

                    {isOwn &&
                        (message.is_read ? (
                            <CheckCheck
                                className="size-3.5 text-sky-300"
                                aria-label="Прочитано"
                            />
                        ) : (
                            <Check
                                className="size-3.5"
                                aria-label="Отправлено"
                            />
                        ))}
                </div>
            </div>
        </div>
    );
}
