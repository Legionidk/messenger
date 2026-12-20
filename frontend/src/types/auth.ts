export type User = {
    id: number;
    username: string;
    created_at: string;
};

export type LoginResponse = {
    access_token: string;
    token_type: "bearer";
    user: User;
};

export type AuthRequest = {
    username: string;
    password: string;
};

export type AuthError = {
    detail: {
        loc: [string, number];
        msg: string;
        type: string;
        input: string;
        ctx: {};
    };
};
