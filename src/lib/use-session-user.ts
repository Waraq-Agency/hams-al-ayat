import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "./firebase";

/**
 * The signed-in admin, for UI labels only. Players are signed in anonymously,
 * so anonymous users count as signed out here. Firestore rules do the real check.
 */
export function useSessionUser() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(
    () => onAuthStateChanged(auth, (u) => setUser(u && !u.isAnonymous ? u : null)),
    [],
  );
  return user;
}
