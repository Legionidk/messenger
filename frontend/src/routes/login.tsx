import { createFileRoute, redirect } from "@tanstack/react-router";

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
    return <div>Hello "/login"!</div>;
}
