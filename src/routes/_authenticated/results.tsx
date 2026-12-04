import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Phone, Crown, Shuffle, LoaderCircle, Trophy, X as XIcon, Users } from "lucide-react";
import { signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { resultsQueryOptions, drawWinner, type ResultRow } from "@/lib/results";
import {
  clearAnnouncement,
  publicName,
  publishAnnouncement,
  readAnnouncement,
  type Announcement,
} from "@/lib/announcement";
import { formatPhone } from "@/lib/participant-phone";
import { GAME_PRIZE, arabicNumber } from "@/lib/game-prize";

export const Route = createFileRoute("/_authenticated/results")({
  loader: ({ context }) => context.queryClient.ensureQueryData(resultsQueryOptions),
  errorComponent: ResultsMessage,
  notFoundComponent: ResultsMessage,
  component: ResultsPage,
});

const fmt = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} — ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Shell = ({ children }: { children: ReactNode }) => (
  <main dir="rtl" className="paper-texture min-h-dvh bg-paper font-body text-ink">
    {children}
  </main>
);

function ResultsMessage() {
  return (
    <Shell>
      <div className="mx-auto w-full max-w-md px-4 py-16 text-center">
        <h1 className="arabic-heading font-display text-2xl font-bold">تعذّر فتح النتائج</h1>
        <p className="mt-3 text-sm leading-7 text-ink-soft">
          جرّب إعادة التحميل، أو ارجع إلى اللعبة.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-ink px-5 py-3 font-display font-bold text-paper"
        >
          رجوع إلى اللعبة
        </Link>
      </div>
    </Shell>
  );
}

function ResultsPage() {
  const { data } = useSuspenseQuery(resultsQueryOptions);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"winners" | "losers">("winners");

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await firebaseSignOut(auth);
    await navigate({ to: "/auth", replace: true });
  };

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["results"] });

  if (!data.ok) {
    return (
      <Shell>
        <div className="mx-auto w-full max-w-md px-4 py-16 text-center">
          <h1 className="arabic-heading font-display text-2xl font-bold">هذه الصفحة للمشرف فقط</h1>
          <p className="mt-3 text-sm leading-7 text-ink-soft">
            الحساب الحالي ليس حساب مشرف اللعبة، لذلك لا تظهر النتائج.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => void signOut()}
              className="rounded-xl bg-ink px-5 py-3 font-display font-bold text-paper"
            >
              تسجيل الخروج
            </button>
            <Link
              to="/"
              className="rounded-xl border-2 border-ink/20 bg-card px-5 py-3 font-display font-bold text-ink"
            >
              رجوع إلى اللعبة
            </Link>
          </div>
        </div>
      </Shell>
    );
  }

  const all = data.rows;
  const winners = all.filter((r) => r.is_correct);
  const losers = all.filter((r) => !r.is_correct);
  const rows = tab === "winners" ? winners : losers;

  return (
    <Shell>
      <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <header className="text-center">
          <p className="inline-block rounded-full border border-gold/45 bg-gold-soft px-3 py-1 text-[11px] font-bold text-ink-soft">
            لوحة المشرف
          </p>
          <h1 className="arabic-heading mt-4 font-display text-3xl font-bold sm:text-4xl">
            نتائج المشاركين
          </h1>
        </header>

        <section className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3" aria-label="الأعداد">
          <Stat label="المشاركون" value={all.length} icon={<Users className="size-4" />} />
          <Stat
            label="الفائزون"
            hint="إجابة صحيحة"
            value={winners.length}
            tone="correct"
            icon={<Trophy className="size-4" />}
          />
          <Stat
            label="الخاسرون"
            hint="إجابة خاطئة"
            value={losers.length}
            tone="wrong"
            icon={<XIcon className="size-4" />}
          />
        </section>

        <DrawCard rows={all} candidates={winners.filter((r) => !r.drawn_at)} />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 px-1">
          <div
            role="tablist"
            aria-label="تقسيم المشاركين"
            className="flex gap-1 rounded-lg bg-paper-deep p-1 text-sm font-bold"
          >
            {(
              [
                ["winners", "الفائزون", winners.length],
                ["losers", "الخاسرون", losers.length],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-2 rounded-md px-3 py-2 transition ${
                  tab === key ? "bg-card text-ink shadow-sm" : "text-ink-soft"
                }`}
              >
                {label}
                <span
                  className={`rounded-full px-2 text-xs ${
                    key === "winners" ? "bg-correct-soft text-correct" : "bg-wrong-soft text-wrong"
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={() => downloadCsv(all)}
              disabled={all.length === 0}
              className="rounded-lg border border-ink/15 bg-card px-3 py-1.5 text-xs font-bold text-ink-soft transition hover:border-gold disabled:opacity-50"
            >
              تصدير Excel (CSV)
            </button>
            <button
              type="button"
              onClick={refresh}
              className="rounded-lg border border-ink/15 bg-card px-3 py-1.5 text-xs font-bold text-ink-soft transition hover:border-gold"
            >
              تحديث
            </button>
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-gold/40 bg-card px-4 py-6 text-center text-sm leading-7 text-ink-soft">
            {tab === "winners" ? "لا يوجد فائز بعد." : "لا يوجد خاسر بعد."}
          </p>
        ) : (
          <ol className="mt-3 grid gap-2.5">
            {rows.map((r, i) => (
              <Row key={r.ref} row={r} index={i + 1} />
            ))}
          </ol>
        )}

        <p className="mt-5 rounded-xl bg-paper-deep/70 px-4 py-3 text-center text-[11px] leading-6 text-ink-soft">
          الفائزون هم أصحاب الإجابة الصحيحة، والسحب يختار واحدًا منهم عشوائيًا ويُسجَّل وقته. الترتيب من
          الأقدم إلى الأحدث. اللاعبون لا يرون الإجابة الصحيحة ولا نتيجتهم.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => void signOut()}
            className="rounded-xl bg-ink px-5 py-3 font-display text-sm font-bold text-paper"
          >
            تسجيل الخروج
          </button>
          <Link
            to="/"
            className="rounded-xl border-2 border-ink/20 bg-card px-5 py-3 font-display text-sm font-bold text-ink"
          >
            رجوع إلى اللعبة
          </Link>
        </div>
      </div>
    </Shell>
  );
}

/**
 * Draws one prize winner among correct answers on the server. While the server
 * answers, candidate names roll for a moment so the draw reads as a draw; the
 * name shown at the end is always the server's pick.
 */
function DrawCard({ rows, candidates }: { rows: ResultRow[]; candidates: ResultRow[] }) {
  const draw = drawWinner;
  const queryClient = useQueryClient();
  const [rolling, setRolling] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmRedraw, setConfirmRedraw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const [announced, setAnnounced] = useState<Announcement | null>(null);
  const [announcing, setAnnouncing] = useState(false);
  useEffect(() => {
    void readAnnouncement().then(setAnnounced);
  }, []);

  const announce = async (winner: ResultRow) => {
    setError(null);
    setAnnouncing(true);
    try {
      await publishAnnouncement(winner);
      setAnnounced({ name: publicName(winner.name), ref: winner.ref });
    } catch {
      setError("تعذّر نشر الإعلان، حاول مرة أخرى.");
    } finally {
      setAnnouncing(false);
    }
  };

  const unannounce = async () => {
    setError(null);
    setAnnouncing(true);
    try {
      await clearAnnouncement();
      setAnnounced(null);
    } catch {
      setError("تعذّر إلغاء الإعلان، حاول مرة أخرى.");
    } finally {
      setAnnouncing(false);
    }
  };

  const drawn = rows.filter((r) => r.drawn_at).sort((a, b) => (a.drawn_at! < b.drawn_at! ? 1 : -1));
  const current = drawn[0];
  const earlier = drawn.slice(1);

  const run = async () => {
    setConfirmRedraw(false);
    setError(null);
    setBusy(true);
    // A new draw replaces the winner: take down any published announcement first.
    if (announced) {
      try {
        await clearAnnouncement();
        setAnnounced(null);
      } catch {
        setError("تعذّر إلغاء الإعلان السابق، فلم يُجرَ السحب.");
        setBusy(false);
        return;
      }
    }
    if (!reducedMotion() && candidates.length > 1) {
      let i = 0;
      timer.current = window.setInterval(() => {
        setRolling(candidates[i++ % candidates.length]!.name);
      }, 70);
    }
    const started = Date.now();
    try {
      const res = await draw();
      const wait = reducedMotion() ? 0 : Math.max(0, 1600 - (Date.now() - started));
      await new Promise((r) => window.setTimeout(r, wait));
      if (!res.ok) {
        setError(
          res.reason === "no_candidates"
            ? "لا يوجد فائز متبقٍّ للسحب."
            : "تعذّر إجراء السحب، حاول مرة أخرى.",
        );
      }
      await queryClient.invalidateQueries({ queryKey: ["results"] });
    } catch {
      setError("تعذّر إجراء السحب، حاول مرة أخرى.");
    } finally {
      window.clearInterval(timer.current);
      setRolling(null);
      setBusy(false);
    }
  };

  return (
    <section aria-label="سحب الفائز" className="game-card mt-4 overflow-hidden">
      <div className="seal-band flex flex-wrap items-center justify-between gap-2 px-5 py-3">
        <p className="font-display text-base font-bold">سحب الفائز بالجائزة</p>
        <p className="text-xs font-bold text-ink-soft">
          {arabicNumber(GAME_PRIZE.amountPerWinner)} ريال لفائز واحد · المرشحون: {candidates.length}
        </p>
      </div>

      <div className="px-5 py-6 text-center" aria-live="polite">
        {busy && rolling ? (
          <p className="font-display text-3xl font-bold text-ink-soft sm:text-4xl">{rolling}</p>
        ) : busy ? (
          <LoaderCircle className="mx-auto size-8 animate-spin text-gold motion-reduce:animate-none" />
        ) : current ? (
          <div className="animate-rise">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-prize text-prize-foreground">
              <Crown className="size-6" />
            </span>
            <p className="mt-2 text-[11px] font-bold text-ink-soft">الفائز المسحوب</p>
            <p className="arabic-heading font-display text-3xl font-bold sm:text-4xl">
              {current.name}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              رقم المشاركة{" "}
              <span dir="ltr" className="font-bold text-ink">
                {current.ref}
              </span>{" "}
              · سُحب {fmt(current.drawn_at!)}
            </p>
            {current.phone && (
              <div className="mt-3 flex justify-center">
                <CallLink phone={current.phone} />
              </div>
            )}
            <div className="mx-auto mt-4 max-w-sm rounded-lg border border-ink/10 bg-paper-deep px-4 py-3 text-sm">
              {announced?.ref === current.ref ? (
                <>
                  <p className="font-bold text-correct">
                    معلن في الموقع: {announced.name} · <span dir="ltr">{announced.ref}</span>
                  </p>
                  <button
                    type="button"
                    disabled={announcing}
                    onClick={() => void unannounce()}
                    className="mt-2 rounded-lg border border-ink/20 bg-card px-4 py-2 text-xs font-bold disabled:opacity-50"
                  >
                    إلغاء الإعلان
                  </button>
                </>
              ) : (
                <>
                  <p className="leading-6 text-ink-soft">
                    الفائز لا يظهر للناس حتى تعلنه. يظهر الاسم الأول فقط ({publicName(current.name)}
                    ) ورقم المشاركة.
                  </p>
                  <button
                    type="button"
                    disabled={announcing}
                    onClick={() => void announce(current)}
                    className="mt-2 rounded-lg bg-prize px-4 py-2 text-xs font-bold text-prize-foreground disabled:opacity-50"
                  >
                    إعلان الفائز في الموقع
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm leading-7 text-ink-soft">
            لم يُسحب فائز بعد. السحب يختار واحدًا عشوائيًا من أصحاب الإجابات الصحيحة.
          </p>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm font-bold text-wrong">
            {error}
          </p>
        )}

        {!busy && !confirmRedraw && (
          <button
            type="button"
            disabled={candidates.length === 0}
            onClick={() => (current ? setConfirmRedraw(true) : void run())}
            className="mx-auto mt-5 flex h-12 items-center justify-center gap-2 rounded-lg bg-ink px-6 font-bold text-paper transition hover:bg-ink/90 disabled:opacity-40"
          >
            <Shuffle className="size-4" />
            {current ? "سحب فائز آخر" : "سحب فائز عشوائي"}
          </button>
        )}
        {!busy && candidates.length === 0 && (
          <p className="mt-2 text-xs text-ink-soft">
            {rows.some((r) => r.is_correct)
              ? "سُحب كل أصحاب الإجابات الصحيحة."
              : "لا توجد إجابة صحيحة بعد."}
          </p>
        )}
        {!busy && confirmRedraw && (
          <div className="animate-rise mx-auto mt-5 max-w-sm rounded-lg border border-wrong/30 bg-wrong-soft/60 p-4 text-sm">
            <p className="leading-7">
              سيُسحب فائز جديد بدل <strong>{current?.name}</strong>، ويبقى السحب السابق مسجَّلًا.
              استخدمه فقط إن تعذّر التواصل مع الفائز.
              {announced && " وسيُلغى الإعلان المنشور في الموقع."}
            </p>
            <div className="mt-3 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmRedraw(false)}
                className="rounded-lg border border-ink/20 bg-card px-4 py-2 font-bold"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => void run()}
                className="rounded-lg bg-ink px-4 py-2 font-bold text-paper"
              >
                تأكيد السحب
              </button>
            </div>
          </div>
        )}
      </div>

      {earlier.length > 0 && (
        <div className="border-t border-ink/10 px-5 py-3 text-xs text-ink-soft">
          <p className="font-bold">سحوبات سابقة</p>
          <ul className="mt-1 space-y-1">
            {earlier.map((r) => (
              <li key={r.ref}>
                {r.name} · <span dir="ltr">{r.ref}</span> · {fmt(r.drawn_at!)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Stat({
  label,
  hint,
  value,
  tone,
  icon,
}: {
  label: string;
  hint?: string;
  value: number;
  tone?: "correct" | "wrong";
  icon: ReactNode;
}) {
  const color = tone === "correct" ? "text-correct" : tone === "wrong" ? "text-wrong" : "text-ink";
  return (
    <div className="rounded-2xl border border-ink/10 bg-card p-3 text-center shadow-sm sm:p-4">
      <p className={`flex items-center justify-center gap-1.5 text-xs font-bold ${color}`}>
        {icon} {label}
      </p>
      <p className={`arabic-heading mt-1 font-display text-3xl font-bold ${color}`}>{value}</p>
      {hint && <p className="text-[11px] text-ink-soft">{hint}</p>}
    </div>
  );
}

function CallLink({ phone }: { phone: string }) {
  return (
    <a
      href={`tel:+${phone}`}
      dir="ltr"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-ink/15 bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:border-gold"
    >
      <Phone className="size-3.5" /> {formatPhone(phone)}
    </a>
  );
}

function Row({ row, index }: { row: ResultRow; index: number }) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 bg-card px-4 py-3 shadow-sm">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-paper-deep text-xs font-bold text-ink-soft">
        {index}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate font-display text-base font-bold">
          {row.name}
          {row.drawn_at && <Crown aria-label="سُحب" className="size-4 shrink-0 text-gold" />}
        </p>
        <p className="mt-0.5 text-xs text-ink-soft">
          <span dir="ltr" className="font-bold">
            {row.ref}
          </span>{" "}
          · {fmt(row.created_at)}
        </p>
      </div>
      {row.phone && <CallLink phone={row.phone} />}
      <span
        className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-bold ${
          row.is_correct ? "bg-correct-soft text-correct" : "bg-wrong-soft text-wrong"
        }`}
      >
        ({row.picked})
      </span>
    </li>
  );
}

/** Every participant as a CSV that opens in Excel with Arabic intact (UTF-8 BOM). */
function downloadCsv(rows: ResultRow[]) {
  const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const fmt = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Riyadh" }) : "";
  const lines = [
    ["رقم المشاركة", "الاسم", "الجوال", "الإجابة", "صحيحة", "وقت المشاركة", "وقت السحب"],
    ...rows.map((r) => [
      r.ref,
      r.name,
      r.phone ? formatPhone(r.phone) : "",
      r.picked,
      r.is_correct ? "نعم" : "لا",
      fmt(r.created_at),
      fmt(r.drawn_at),
    ]),
  ].map((row) => row.map((v) => cell(String(v))).join(","));
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `participants-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
