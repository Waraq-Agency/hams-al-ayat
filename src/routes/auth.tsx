import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LoaderCircle, LogIn } from "lucide-react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { RESULTS_OWNER_EMAIL, isResultsOwner } from "@/lib/results-owner";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

/**
 * Admin sign-in with Google. Only the admin's verified Google account can read
 * the results; Firestore rules check the same email.
 */
function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in as the admin: go straight to the results.
  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        if (u && !u.isAnonymous && isResultsOwner(u.email, u.emailVerified))
          void navigate({ to: "/results", replace: true });
      }),
    [navigate],
  );

  const signIn = async () => {
    setError(null);
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ login_hint: RESULTS_OWNER_EMAIL, prompt: "select_account" });
      const { user } = await signInWithPopup(auth, provider);
      if (!isResultsOwner(user.email, user.emailVerified)) {
        await signOut(auth);
        setError("هذا الحساب ليس حساب مشرف اللعبة.");
      }
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request")
        setError("تعذّر تسجيل الدخول، حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main dir="rtl" className="paper-texture min-h-dvh bg-paper font-body text-ink">
      <div className="mx-auto w-full max-w-md px-4 pb-16 pt-12 sm:px-6">
        <header className="text-center">
          <p className="inline-block rounded-full border border-gold/45 bg-gold-soft px-3 py-1 text-[11px] font-bold text-ink-soft">
            لوحة المشرف
          </p>
          <h1 className="arabic-heading mt-4 font-display text-3xl font-bold sm:text-4xl">
            نتائج المشاركين
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-ink-soft">
            هذه الصفحة خاصة بمشرف اللعبة وحده. ادخل بحساب Google الخاص بالمشرف.
          </p>
        </header>

        <div className="game-card animate-rise mt-8 p-5 sm:p-6">
          <button
            type="button"
            onClick={() => void signIn()}
            disabled={busy}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink text-sm font-bold text-paper transition hover:bg-ink/90 disabled:opacity-50"
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
            ) : (
              <LogIn className="size-4" />
            )}
            {busy ? "جارٍ الدخول…" : "الدخول بحساب Google"}
          </button>
          {error && (
            <p role="alert" className="mt-3 text-center text-sm font-bold text-wrong">
              {error}
            </p>
          )}
        </div>

        <p className="mt-8 text-center">
          <Link to="/" className="text-xs font-bold text-gold underline underline-offset-4">
            رجوع إلى اللعبة
          </Link>
        </p>
      </div>
    </main>
  );
}
