import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MessageSquarePlus, Search } from "lucide-react";

import apiClient from "@/api/client";
import { ApiError } from "@/api/fetcher";
import type { UserSearchResult } from "@/types/chat";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";

type UserSearchDialogProps = {
    accessToken: string;
    onChatCreated: (chatId: number) => void;
};

export function UserSearchDialog({
    accessToken,
    onChatCreated,
}: UserSearchDialogProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const normalizedSearch = search.trim();

    const {
        data: users = [],
        isFetching,
        error: searchError,
    } = useQuery({
        queryKey: ["users", "search", accessToken, normalizedSearch],
        queryFn: () =>
            apiClient.users.search({
                accessToken,
                query: normalizedSearch,
            }),
        enabled: open && normalizedSearch.length >= 2,
        retry: false,
    });

    const createChat = useMutation({
        mutationFn: (user: UserSearchResult) =>
            apiClient.chats.create({
                accessToken,
                userId: user.id,
            }),
        onSuccess: (chat) => {
            setOpen(false);
            setSearch("");
            onChatCreated(chat.id);
        },
    });

    const handleOpenChange = (nextOpen: boolean) => {
        setOpen(nextOpen);

        if (!nextOpen) {
            setSearch("");
            createChat.reset();
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" title="Создать чат">
                    <MessageSquarePlus className="size-5" />
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Новый чат</DialogTitle>
                    <DialogDescription>
                        Найдите пользователя по имени и начните переписку.
                    </DialogDescription>
                </DialogHeader>

                <Command shouldFilter={false} className="rounded-lg border">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <CommandInput
                            value={search}
                            onValueChange={setSearch}
                            placeholder="Введите имя пользователя..."
                        />
                    </div>

                    <CommandList>
                        {normalizedSearch.length < 2 && (
                            <CommandEmpty>
                                Введите хотя бы два символа.
                            </CommandEmpty>
                        )}

                        {normalizedSearch.length >= 2 && isFetching && (
                            <CommandEmpty>Ищем пользователей...</CommandEmpty>
                        )}

                        {normalizedSearch.length >= 2 &&
                            !isFetching &&
                            !searchError &&
                            users.length === 0 && (
                                <CommandEmpty>
                                    Пользователи не найдены.
                                </CommandEmpty>
                            )}

                        {searchError && (
                            <div className="px-4 py-6 text-center text-sm text-destructive">
                                {searchError instanceof ApiError
                                    ? searchError.message
                                    : "Не удалось выполнить поиск."}
                            </div>
                        )}

                        {users.length > 0 && (
                            <CommandGroup heading="Пользователи">
                                {users.map((user) => (
                                    <CommandItem
                                        key={user.id}
                                        value={user.username}
                                        disabled={createChat.isPending}
                                        onSelect={() => createChat.mutate(user)}
                                        className="cursor-pointer"
                                    >
                                        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 font-medium text-primary">
                                            {user.username
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <span>{user.username}</span>

                                        {createChat.isPending && (
                                            <span className="ml-auto text-xs text-muted-foreground">
                                                Создание...
                                            </span>
                                        )}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}
                    </CommandList>
                </Command>

                {createChat.isError && (
                    <p className="text-sm text-destructive">
                        {createChat.error instanceof ApiError
                            ? createChat.error.message
                            : "Не удалось создать чат."}
                    </p>
                )}
            </DialogContent>
        </Dialog>
    );
}
