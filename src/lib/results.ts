import { queryOptions } from "@tanstack/react-query";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { auth, authReady, db } from "./firebase";
import { participationRef } from "./participation-ref";
import { isResultsOwner } from "./results-owner";

export type ResultRow = {
  ref: string;
  name: string;
  phone: string | null;
  picked: string;
  is_correct: boolean;
  created_at: string;
  drawn_at: string | null;
};

export type ResultsResult = { ok: true; rows: ResultRow[] } | { ok: false; reason: "not_owner" };
export type DrawResult =
  | { ok: true; winner: ResultRow }
  | { ok: false; reason: "not_owner" | "no_candidates" | "error" };

type Row = ResultRow & { id: string };

const iso = (t: Timestamp | null | undefined) => (t ? t.toDate().toISOString() : null);

async function isOwner() {
  const user = (await authReady()) ?? auth.currentUser;
  return Boolean(user && isResultsOwner(user.email, user.emailVerified));
}

/**
 * Owner-only: every answered entry, oldest first. Firestore rules refuse this
 * read for anyone else, and the answer key (config/answer) is likewise owner-only.
 */
async function readRows(): Promise<Row[]> {
  const [key, snap] = await Promise.all([
    getDoc(doc(db, "config", "answer")),
    getDocs(collection(db, "participants")),
  ]);
  const correct = key.data()?.["correct"] as string | undefined;
  if (!correct) throw new Error("config/answer is missing");
  return snap.docs
    .map((d) => {
      const v = d.data();
      return {
        id: d.id,
        ref: participationRef(String(v["uid"] ?? d.id)),
        name: String(v["name"] ?? ""),
        phone: (v["phone"] as string | undefined) ?? d.id,
        picked: (v["picked"] as string | null) ?? "",
        is_correct: v["picked"] === correct,
        created_at: iso(v["answered_at"] ?? v["created_at"]) ?? new Date(0).toISOString(),
        drawn_at: iso(v["drawn_at"]),
      };
    })
    .filter((r) => r.picked) // registered but never answered: not an attempt
    .sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
}

export async function listResults(): Promise<ResultsResult> {
  if (!(await isOwner())) return { ok: false, reason: "not_owner" };
  const rows = await readRows();
  return { ok: true, rows: rows.map(({ id: _id, ...r }) => r) };
}

/** Owner-only random draw among correct answers not drawn before. */
export async function drawWinner(): Promise<DrawResult> {
  if (!(await isOwner())) return { ok: false, reason: "not_owner" };
  try {
    const pool = (await readRows()).filter((r) => r.is_correct && !r.drawn_at);
    if (pool.length === 0) return { ok: false, reason: "no_candidates" };
    const pick = new Uint32Array(1);
    crypto.getRandomValues(pick);
    const winner = pool[pick[0]! % pool.length]!;
    await updateDoc(doc(db, "participants", winner.id), { drawn_at: serverTimestamp() });
    const { id: _id, ...row } = winner;
    return { ok: true, winner: { ...row, drawn_at: new Date().toISOString() } };
  } catch (e) {
    console.error("drawWinner failed", e);
    return { ok: false, reason: "error" };
  }
}

export const resultsQueryOptions = queryOptions({
  queryKey: ["results"],
  queryFn: () => listResults(),
});
