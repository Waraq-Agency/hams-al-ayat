// Protected pages: visitors who are not signed in with a real account go to /auth.
// Firestore rules are what actually keep the data owner-only.
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { auth, authReady } from "@/lib/firebase";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    const user = (await authReady()) ?? auth.currentUser;
    if (!user || user.isAnonymous) throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
});
