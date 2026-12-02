import { FirebaseError } from "firebase/app";
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db, playerUser } from "./firebase";
import { isGameClosed } from "./game-schedule";
import type { AnswerKey } from "./game-attempt";
import { nameKey } from "./participant-name";
import { participationRef } from "./participation-ref";

/**
 * One document per Saudi mobile number: participants/9665XXXXXXXX. The
 * Firestore rules (firestore.rules) are what enforce the game:
 * - a number can be registered once, ever (create fails if the document exists);
 * - only the device that registered it can answer, once (picked goes null → letter);
 * - nothing is accepted after the closing time;
 * - nobody but the admin can read entries, so a player never learns the result.
 * The correct answer is not in this code: it sits in config/answer, readable by
 * the admin only.
 */

export type RegisterResult = { ok: true } | { ok: false; reason: "already_played" | "closed" | "error" };
export type SubmitResult =
  | { ok: true; ref: string }
  | { ok: false; reason: "already_played" | "closed" | "error" };

const denied = (e: unknown) => e instanceof FirebaseError && e.code === "permission-denied";

export async function registerPlayer(name: string, phone: string): Promise<RegisterResult> {
  if (isGameClosed()) return { ok: false, reason: "closed" };
  try {
    const user = await playerUser();
    const clean = name.trim().replace(/\s+/g, " ");
    await setDoc(doc(db, "participants", phone), {
      uid: user.uid,
      name: clean,
      name_key: nameKey(clean),
      phone,
      picked: null,
      created_at: serverTimestamp(),
    });
    return { ok: true };
  } catch (e) {
    if (denied(e)) return { ok: false, reason: isGameClosed() ? "closed" : "already_played" };
    console.error("registerPlayer failed", e);
    return { ok: false, reason: "error" };
  }
}

/** Frees a number this device registered but has not answered with yet. */
export async function releasePlayer(phone: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "participants", phone));
  } catch (e) {
    console.error("releasePlayer failed", e);
  }
}

export async function submitAnswer(phone: string, picked: AnswerKey): Promise<SubmitResult> {
  if (isGameClosed()) return { ok: false, reason: "closed" };
  try {
    const user = await playerUser();
    await updateDoc(doc(db, "participants", phone), {
      picked,
      answered_at: serverTimestamp(),
    });
    return { ok: true, ref: participationRef(user.uid) };
  } catch (e) {
    if (denied(e)) return { ok: false, reason: isGameClosed() ? "closed" : "already_played" };
    console.error("submitAnswer failed", e);
    return { ok: false, reason: "error" };
  }
}
