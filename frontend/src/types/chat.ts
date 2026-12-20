export type ChatParticipant = {
    id: number;
    username: string;
};

export type ChatListItem = {
    id: number;
    created_at: string;
    last_message_at: string | null;
    participant: ChatParticipant;
    last_message: string | null;
};

export type UserSearchResult = {
    id: number;
    username: string;
};

export type CreateChatResponse = {
    id: number;
    created_at: string;
    last_message_at: string | null;
};

export type Message = {
    id: number;
    content: string;
    created_at: string;
    sender: ChatParticipant;
};

export type IncomingWebSocketMessage = {
    type: "message";
    id: number;
    chat_id: number;
    content: string;
    created_at: string;
    sender: ChatParticipant;
};

export type WebSocketErrorMessage = {
    type: "error";
    detail: string;
};
