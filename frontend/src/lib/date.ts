function parseDate(date: string): Date | null {
    const value = new Date(date);

    return Number.isNaN(value.getTime()) ? null : value;
}

function isSameDay(first: Date, second: Date): boolean {
    return (
        first.getFullYear() === second.getFullYear() &&
        first.getMonth() === second.getMonth() &&
        first.getDate() === second.getDate()
    );
}

export function formatMessageTime(date: string): string {
    const value = parseDate(date);

    if (!value) return "";

    return value.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatChatDate(date: string | null): string {
    if (!date) return "";

    const value = parseDate(date);

    if (!value) return "";

    const now = new Date();

    if (isSameDay(value, now)) {
        return formatMessageTime(date);
    }

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    if (isSameDay(value, yesterday)) {
        return "Вчера";
    }

    return value.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}
