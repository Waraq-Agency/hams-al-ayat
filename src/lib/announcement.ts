import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";

/**
 * The public winner announcement: one document, public/announcement, that
 * anyone may read and only the admin may write (firestore.rules). Nothing is
 * shown on the site until the admin publishes it from the results page.
 */
export type Announcement = { name: string; ref: string };

const ref = () => doc(db, "public", "announcement");

/** First word of the name only, so the full name is never published. */
export function publicName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

export async function readAnnouncement(): Promise<Announcement | null> {
  try {
    const snap = await getDoc(ref());
    const v = snap.data();
    if (!v || typeof v["ref"] !== "string") return null;
    return { name: String(v["name"] ?? ""), ref: v["ref"] };
  } catch {
    return null;
  }
}

export async function publishAnnouncement(winner: { name: string; ref: string }) {
  await setDoc(ref(), { name: publicName(winner.name), ref: winner.ref, at: serverTimestamp() });
}

export async function clearAnnouncement() {
  await deleteDoc(ref());
}
