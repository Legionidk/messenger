import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider, useAuth } from "./auth";
import { routeTree } from "./routeTree.gen";
import "./index.css";

document.documentElement.classList.add("dark");

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}

const router = createRouter({
    routeTree,
    defaultPreload: "intent",
    scrollRestoration: true,
    context: {
        auth: undefined!,
    },
});

const queryClient = new QueryClient();

function AppRouter() {
    const auth = useAuth();
    return <RouterProvider router={router} context={{ auth }} />;
}

const rootElement = document.getElementById("root")!;
rootElement.classList = "min-h-dvh"

if (!rootElement.innerHTML) {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <AppRouter />
            </AuthProvider>
        </QueryClientProvider>,
    );
}
