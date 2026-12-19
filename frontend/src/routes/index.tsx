import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
    component: RouteComponent,
    beforeLoad: async ({ context }) => {
        const user = await context.auth.ensureUser();

        if (!user) {
            console.log(Boolean(user));
            throw redirect({ to: "/login" });
        }
    },
});

function RouteComponent() {
    return <div>Hello "/"!</div>;
}
