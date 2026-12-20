import fetcher from "./fetcher";
import * as types from "../types/auth";

const loginFn = async ({ username, password }: types.AuthRequest) => {
    return fetcher<types.LoginResponse>({
        path: "/auth/login",
        method: "post",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
    });
};

const registerFn = async ({ username, password }: types.AuthRequest) => {
    return fetcher<types.User>({
        path: "/auth/register",
        method: "post",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
    });
};

const meFn = async ({ accessToken }: { accessToken: string }) => {
    return fetcher<types.User>({
        path: "/auth/me",
        method: "get",
        headers: {
            "Content-Type": "application/json",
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
