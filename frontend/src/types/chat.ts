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
    is_read: boolean;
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
    message: Omit<Message, "is_read">;
};

export type ReadReceiptNotification = {
    type: "read_receipt";
    chat_id: number;
    user_id: number;
    last_read_message_id: number;
};

export type WebSocketErrorMessage = {
    type: "error";
    detail: string;
};
