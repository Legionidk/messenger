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
    unread_count: number;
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

export type NewMessageNotification = {
    type: "new_message";
    chat_id: number;
    message: Message;
};

export type WebSocketErrorMessage = {
    type: "error";
    detail: string;
};
