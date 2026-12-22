import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from "@tanstack/react-router";

import { currentUserQueryOptions } from "./features/auth/hooks/useCurrentUser";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { RegisterPage } from "./features/auth/pages/RegisterPage";
import { CreateEventPage } from "./features/events/pages/CreateEventPage";
import { EditEventPage } from "./features/events/pages/EditEventPage";
import { EventDetailPage } from "./features/events/pages/EventDetailPage";
import { MyEventsPage } from "./features/events/pages/MyEventsPage";
import { AppLayout } from "./layouts/AppLayout";
import { queryClient } from "./lib/query-client";

interface RouterContext {
  queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
});

/** Pages for logged-out users only. */
const guestLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: "guest",
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.query(currentUserQueryOptions);
    if (user) {
      throw redirect({ to: "/" });
    }
  },
});

/** Pages for logged-in users only. */
const authLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: "auth",
  component: AppLayout,
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.query(currentUserQueryOptions);
    if (!user) {
      throw redirect({ to: "/login" });
    }
  },
});

const loginRoute = createRoute({
  getParentRoute: () => guestLayout,
  path: "/login",
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => guestLayout,
  path: "/register",
  component: RegisterPage,
});

const homeRoute = createRoute({
  getParentRoute: () => authLayout,
  path: "/",
  component: MyEventsPage,
});

const createEventRoute = createRoute({
  getParentRoute: () => authLayout,
  path: "/events/new",
  component: CreateEventPage,
});

const eventDetailRoute = createRoute({
  getParentRoute: () => authLayout,
  path: "/events/$eventId",
  component: EventDetailPage,
});

const editEventRoute = createRoute({
  getParentRoute: () => authLayout,
  path: "/events/$eventId/edit",
  component: EditEventPage,
});

const routeTree = rootRoute.addChildren([
  guestLayout.addChildren([loginRoute, registerRoute]),
  authLayout.addChildren([homeRoute, createEventRoute, eventDetailRoute, editEventRoute]),
]);

export const router = createRouter({
  routeTree,
  context: { queryClient },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
