import fetcher from "./fetcher";
import type { AuthRequest, LoginResponse, User } from "@/types/auth";
import type {
    ChatListItem,
    CreateChatResponse,
    UserSearchResult,
    Message,
} from "@/types/chat";

// auth
const loginFn = async (data: AuthRequest) => {
    return fetcher<LoginResponse>({
        path: "/auth/login",
        method: "post",
        body: JSON.stringify(data),
    });
};

const registerFn = async (data: AuthRequest) => {
    return fetcher<User>({
        path: "/auth/register",
        method: "post",
        body: JSON.stringify(data),
    });
};

const meFn = async ({ accessToken }: { accessToken: string }) => {
    return fetcher<User>({
        path: "/auth/me",
        method: "get",
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });
};

// chats
const getChatsFn = async ({ accessToken }: { accessToken: string }) => {
    return fetcher<ChatListItem[]>({
        path: "/chats",
        method: "get",
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });
};

const createChatFn = async ({
    accessToken,
    userId,
}: {
    accessToken: string;
    userId: number;
}) => {
    return fetcher<CreateChatResponse>({
        path: "/chats",
        method: "post",
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
            user_id: userId,
        }),
    });
};

const getMessagesFn = async ({
    accessToken,
    chatId,
}: {
    accessToken: string;
    chatId: number;
}) => {
    return fetcher<Message[]>({
        path: `/chats/${chatId}/messages`,
        method: "get",
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });
};

const markChatReadFn = async ({
    accessToken,
    chatId,
}: {
    accessToken: string;
    chatId: number;
}) => {
    return fetcher<void>({
        path: `/chats/${chatId}/read`,
        method: "post",
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });
};

// users
const searchUserFn = async ({
    accessToken,
    query,
}: {
    accessToken: string;
    query: string;
}) => {
    return fetcher<UserSearchResult[]>({
        path: "/users/search",
        method: "get",
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
        searchParams: {
            q: query,
        },
    });
};

export default {
    auth: {
        me: meFn,
        login: loginFn,
        register: registerFn,
    },
    chats: {
        list: getChatsFn,
        create: createChatFn,
        messages: getMessagesFn,
        markRead: markChatReadFn,
    },
    users: {
        search: searchUserFn,
    },
};
