import { useState, useEffect } from "react";
import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";

import apiClient from "../api/client";
import { useAuth } from "@/auth";
import type { AuthRequest, LoginResponse } from "../types/auth";
import { ApiError } from "@/api/fetcher";

export const Route = createFileRoute("/login")({
    component: RouteComponent,
    beforeLoad: async ({ context }) => {
        const user = await context.auth.ensureUser();

        if (user) {
            throw redirect({ to: "/" });
        }
    },
});

function RouteComponent() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<AuthRequest>();

    const navigate = Route.useNavigate();
    const auth = useAuth();

    const [shouldNavigate, setShouldNavigate] = useState(false);

    const { error, isPending, mutate } = useMutation<
        LoginResponse,
        ApiError,
        AuthRequest
    >({
        mutationFn: apiClient.auth.login,
        onSuccess: (result) => {
            auth.login(result.user, result.access_token);
            setShouldNavigate(true);
        },
    });

    useEffect(() => {
        if (shouldNavigate && auth.accessToken && auth.user) {
            navigate({ to: "/" });
        }
    }, [shouldNavigate, auth.accessToken, auth.user, navigate]);

    return (
        <section className="flex min-h-dvh items-center justify-center p-4">
            <form
                onSubmit={handleSubmit((data) => {
                    mutate({
                        username: data.username,
                        password: data.password,
                    });
                })}
                className="w-full max-w-[400px]"
            >
                <FieldGroup>
                    <p className="text-2xl font-bold">Вход</p>

                    {error && (
                        <p className="text-destructive text-sm">
                            {error.message}
                        </p>
                    )}

                    <Field>
                        <FieldLabel htmlFor="username-input">
                            Имя пользователя
                        </FieldLabel>
                        <Input
                            disabled={isPending}
                            id="username-input"
                            type="text"
                            placeholder="lololo666"
                            {...register("username", {
                                required: "Это обязательное поле",
                                minLength: {
                                    value: 3,
                                    message: "Минимум 3 символа",
                                },
                                maxLength: {
                                    value: 32,
                                    message: "Максимум 32 символа",
                                },
                                pattern: {
                                    value: /^[a-zA-Z0-9_]+$/,
                                    message:
                                        "Допустимы только латинские буквы, цифры и _",
                                },
                            })}
                        />

                        {errors.username?.message && (
                            <FieldDescription className="text-destructive">
                                {errors.username.message}
                            </FieldDescription>
                        )}
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="password-input">Пароль</FieldLabel>
                        <Input
                            disabled={isPending}
                            id="password-input"
                            type="password"
                            placeholder="coolboy123"
                            {...register("password", {
                                required: "Это обязательное поле",
                                minLength: {
                                    value: 8,
                                    message: "Минимум 8 символов",
                                },
                                maxLength: {
                                    value: 128,
                                    message: "Максимум 128 символов",
                                },
                            })}
                        />

                        {errors.password?.message && (
                            <FieldDescription className="text-destructive">
                                {errors.password.message}
                            </FieldDescription>
                        )}
                    </Field>

                    <Button type="submit" disabled={isPending}>
                        Войти
                    </Button>

                    <Button variant={"link"}>
                        <Link to="/register">У меня еще нет аккаунта :(</Link>
                    </Button>
                </FieldGroup>
            </form>
        </section>
    );
}
