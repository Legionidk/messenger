import * as React from "react";
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router";

import type { AuthState } from "../auth";
import { Toaster } from "@/components/ui/toast";

type RouterContext = {
    auth: AuthState;
};

export const Route = createRootRouteWithContext<RouterContext>()({
    component: RootComponent,
});

function RootComponent() {
    return (
        <React.Fragment>
            <Outlet />
            <Toaster />
        </React.Fragment>
    );
}
