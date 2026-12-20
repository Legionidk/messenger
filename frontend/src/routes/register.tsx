import { createFileRoute, redirect, Link } from "@tanstack/react-router";

import { Field, FieldLabel, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/register")({
    component: RouteComponent,
    beforeLoad: async ({ context }) => {
        const user = await context.auth.ensureUser();

        if (user) {
            throw redirect({ to: "/" });
        }
    },
});

function RouteComponent() {
    return (
        <section className="flex min-h-dvh items-center justify-center p-4">
            <form className="w-full max-w-[400px]">
                <FieldGroup>
                    <p className="text-2xl font-bold">Регистрация</p>

                    <Field>
                        <FieldLabel htmlFor="username-input">
                            Имя пользователя
                        </FieldLabel>
                        <Input
                            id="username-input"
                            type="text"
                            placeholder="lololo666"
                        />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="password-input">
                            Пароль
                        </FieldLabel>
                        <Input
                            id="password-input"
                            type="password"
                            placeholder="coolboy123"
                        />
                    </Field>

                    <Button>Зарегистрироваться</Button>

                    <Button variant="link">
                        <Link to="/login">У меня уже есть аккаунт :)</Link>
                    </Button>
                </FieldGroup>
            </form>
        </section>
    );
}
