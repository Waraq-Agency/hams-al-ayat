import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./firebase-config";

export const app = initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(app);
export const db = getFirestore(app);

/** Resolves once Firebase has restored any saved sign-in on this device. */
export function authReady(): Promise<User | null> {
  return new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, (user) => {
      stop();
      resolve(user);
    });
  });
}

/**
 * Players sign in anonymously: no form, but a stable id on this device, so the
 * Firestore rules can let only the device that registered a number answer for it.
 */
export async function playerUser(): Promise<User> {
  const user = (await authReady()) ?? auth.currentUser;
  if (user) return user;
  return (await signInAnonymously(auth)).user;
}
