import fetcher from "./fetcher";
import type { AuthRequest, LoginResponse, User } from "@/types/auth";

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

export default {
    auth: {
        me: meFn,
        login: loginFn,
        register: registerFn,
    },
};
