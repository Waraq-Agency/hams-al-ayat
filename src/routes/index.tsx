import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { registerPlayer, releasePlayer, submitAnswer } from "@/lib/participants";
import { useSessionUser } from "@/lib/use-session-user";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  UserRound,
  Smartphone,
  LockKeyhole,
  Check,
  LoaderCircle,
  CircleCheck,
  CalendarClock,
  MailCheck,
  ShieldCheck,
  Scale,
  Pencil,
  ArrowRight,
} from "lucide-react";
import { GameShare } from "@/components/game-share";
import { AuthorCard } from "@/components/author-card";
import { WinnerBanner } from "@/components/winner-banner";
import { readAnnouncement, type Announcement } from "@/lib/announcement";
import { canConfirmAnswer, isAnswerKey, type AnswerKey } from "@/lib/game-attempt";
import { GameCover } from "@/components/game-cover";
import { GameTypographyControl } from "@/components/game-typography-control";
import { formatPhone, maskPhone, phoneKey } from "@/lib/participant-phone";
import { GAME_PRIZE, arabicNumber } from "@/lib/game-prize";
import { formatGameEnd, isGameClosed } from "@/lib/game-schedule";

// v2: the attempt is now tied to a mobile number; earlier saves are ignored.
const STORE_KEY = "hams-al-ayat-attempt-v2";

type Saved = {
  name: string;
  phone: string;
  picked: AnswerKey | null;
  status: "playing" | "sent" | "blocked";
  ref?: string;
};

export const Route = createFileRoute("/")({
  component: Index,
});

const OPTIONS: { key: AnswerKey; text: string }[] = [
  { key: "أ", text: "بالاثنين: الفكرة والعنوان." },
  { key: "ب", text: "بالفكرة دون العنوان." },
  { key: "ج", text: "بالعنوان دون الفكرة." },
  { key: "د", text: "لا شيء، ما دام لم يُنقل من كتابه حرف وغير مسجّل." },
];

const STEPS = ["التسجيل", "الإجابة", "الإرسال"];

const scrollTo = (el: HTMLElement | null) => {
  if (!el) return;
  el.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    block: "start",
  });
  el.focus({ preventScroll: true });
};

function Index() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<AnswerKey | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [phoneDraft, setPhoneDraft] = useState("");
  const [touched, setTouched] = useState(false);
  const [consent, setConsent] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [winner, setWinner] = useState<Announcement | null>(null);
  useEffect(() => {
    void readAnnouncement().then(setWinner);
  }, []);
  const questionRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const user = useSessionUser();

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) ?? "null");
      if (
        typeof s?.name === "string" &&
        typeof s?.phone === "string" &&
        ["playing", "sent", "blocked"].includes(s?.status)
      ) {
        setSaved({
          name: s.name,
          phone: s.phone,
          picked: isAnswerKey(s.picked) ? s.picked : null,
          status: s.status,
          ...(typeof s.ref === "string" ? { ref: s.ref } : {}),
        });
      }
    } catch {}
    setClosed(isGameClosed());
    setReady(true);
  }, []);

  const persist = (next: Saved) => {
    setSaved(next);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {}
  };

  const cleanName = nameDraft.trim().replace(/\s+/g, " ");
  const phone = phoneKey(phoneDraft);
  const nameOk = cleanName.length >= 2;
  const canRegister = nameOk && phone !== null && consent && !busy;

  const register = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    if (!canRegister || !phone) return;
    setBusy(true);
    try {
      const res = await registerPlayer(cleanName, phone);
      if (!res.ok) {
        if (res.reason === "closed") setClosed(true);
        else if (res.reason === "already_played")
          setError("هذا الرقم شارك من قبل. لكل رقم جوال محاولة واحدة فقط.");
        else setError("تعذّر التسجيل، تحقّق من الاتصال وحاول مرة أخرى.");
        return;
      }
      persist({ name: cleanName, phone, picked: null, status: "playing" });
    } finally {
      setBusy(false);
    }
  };

  /** Back to registration with the details filled in, before anything is sent. */
  const editDetails = () => {
    if (!saved || saved.status !== "playing") return;
    void releasePlayer(saved.phone);
    setNameDraft(saved.name);
    setPhoneDraft(formatPhone(saved.phone));
    setConsent(true);
    setReviewing(false);
    setSaved(null);
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {}
  };

  const confirm = async () => {
    if (!saved || !canConfirmAnswer(selected, saved.picked, busy) || !selected) return;
    const key = selected;
    setBusy(true);
    setError(null);
    try {
      const res = await submitAnswer(saved.phone, key);
      if (res.ok) persist({ ...saved, picked: key, status: "sent", ref: res.ref });
      else if (res.reason === "already_played") persist({ ...saved, status: "blocked" });
      else if (res.reason === "closed") setClosed(true);
      else setError("تعذّر إرسال إجابتك، حاول مرة أخرى.");
    } catch {
      setError("تعذّر إرسال إجابتك، تحقّق من الاتصال وحاول مرة أخرى.");
    } finally {
      setBusy(false);
      setReviewing(false);
    }
  };

  const playing = saved?.status === "playing" && !closed;
  const finished = saved?.status === "sent" || saved?.status === "blocked";
  const stage = finished ? 3 : playing ? 2 : 1;

  useEffect(() => {
    if (!finished) return;
    const t = window.setTimeout(() => scrollTo(resultRef.current), 120);
    return () => window.clearTimeout(t);
  }, [finished]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => scrollTo(questionRef.current), 80);
    return () => window.clearTimeout(t);
  }, [playing]);

  return (
    <main dir="rtl" className="min-h-dvh bg-paper font-body text-ink">
      <GameCover playing={Boolean(saved)} />
      <div
        className={`mx-auto w-full px-4 pb-8 pt-2 sm:px-8 sm:pb-12 sm:pt-6 ${playing ? "max-w-6xl" : "max-w-3xl"}`}
      >
        <div className="sticky top-0 z-10 -mx-4 border-b border-ink/10 bg-paper/95 px-4 py-2 backdrop-blur sm:mx-0 sm:px-0 sm:py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <ol
              className="game-progress grid min-w-0 flex-1 grid-cols-3 gap-1.5 sm:gap-2"
              aria-label="مراحل اللعبة"
            >
              {STEPS.map((label, i) => {
                const on = i + 1 <= stage;
                return (
                  <li
                    key={label}
                    aria-current={i + 1 === stage ? "step" : undefined}
                    className={`relative flex items-center justify-center gap-2 px-1.5 py-2 text-xs font-bold transition-colors ${
                      on ? "text-ink" : "text-ink-soft/60"
                    }`}
                  >
                    <span
                      className={`grid size-6 shrink-0 place-items-center rounded-full text-[10px] transition-colors sm:size-7 sm:text-xs ${
                        on ? "bg-gold text-paper" : "bg-ink/10 text-ink-soft"
                      }`}
                    >
                      {i + 1 < stage ? <Check className="size-3" /> : ["١", "٢", "٣"][i]}
                    </span>
                    <span className="step-label truncate">{label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2 -bottom-2 h-0.5 rounded-full transition-colors sm:-bottom-3 ${
                        on ? "bg-gold" : "bg-transparent"
                      }`}
                    />
                  </li>
                );
              })}
            </ol>
            <GameTypographyControl />
          </div>
        </div>

        {!ready ? (
          <div
            role="status"
            className="flex min-h-52 items-center justify-center gap-2 text-sm text-ink-soft"
          >
            <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" /> جارٍ تجهيز
            اللعبة…
          </div>
        ) : closed && !finished ? (
          <section
            aria-live="polite"
            className="animate-rise game-card mx-auto mt-8 max-w-2xl overflow-hidden text-center"
          >
            <div className="seal-band px-5 pb-6 pt-8">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-paper text-gold shadow-sm">
                <CalendarClock className="size-8" strokeWidth={1.5} />
              </span>
              <h2 className="arabic-heading mt-3 font-display text-2xl font-bold sm:text-3xl">
                انتهت المسابقة
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm leading-7 text-ink-soft">
                أُغلق باب المشاركة {formatGameEnd()}. شكرًا لكل من شارك، وسنتواصل مع الفائز على رقم
                جواله.
              </p>
            </div>
          </section>
        ) : !saved ? (
          <form
            onSubmit={register}
            noValidate
            className="animate-rise mx-auto mt-6 max-w-2xl sm:mt-10"
          >
            <div className="game-card p-5 sm:p-8">
              <div className="text-center">
                <p className="text-xs font-bold text-gold">قبل أن تبدأ</p>
                <h2 className="arabic-heading mt-1 font-display text-2xl font-bold sm:text-3xl">
                  سجّل بياناتك للمشاركة
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm leading-7 text-ink-soft">
                  نحتاج اسمك ورقم جوالك للتواصل معك إن كنت الفائز. لكل رقم محاولة واحدة فقط.
                </p>
                <p className="mx-auto mt-3 inline-flex items-center gap-2 rounded-full bg-paper-deep px-3 py-1.5 text-xs font-bold text-ink">
                  <CalendarClock className="size-4 shrink-0 text-gold" /> تنتهي المسابقة{" "}
                  {formatGameEnd()}
                </p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field
                  id="player-name"
                  label="الاسم"
                  icon={<UserRound className="size-5" />}
                  error={touched && !nameOk ? "اكتب اسمك (حرفان على الأقل)." : null}
                >
                  <input
                    id="player-name"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={40}
                    autoComplete="name"
                    placeholder="الاسم الكامل"
                    aria-invalid={touched && !nameOk}
                    aria-describedby="player-name-error"
                    className="game-input"
                  />
                </Field>
                <Field
                  id="player-phone"
                  label="رقم الجوال"
                  icon={<Smartphone className="size-5" />}
                  error={touched && !phone ? "أدخل رقم جوال سعودي صحيح، مثل 05XXXXXXXX." : null}
                >
                  <input
                    id="player-phone"
                    value={phoneDraft}
                    onChange={(e) => setPhoneDraft(e.target.value)}
                    maxLength={20}
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder="05X XXX XXXX"
                    aria-invalid={touched && !phone}
                    aria-describedby="player-phone-error"
                    className="game-input text-right placeholder:text-right"
                  />
                </Field>
              </div>

              <p aria-live="polite" className="-mt-2 min-h-6 text-xs text-ink-soft">
                {phone ? (
                  <>
                    سنتواصل معك على:{" "}
                    <strong dir="ltr" className="text-ink">
                      {formatPhone(phone)}
                    </strong>{" "}
                    — تأكد أنه رقمك الصحيح.
                  </>
                ) : (
                  ""
                )}
              </p>

              <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-lg border border-ink/15 bg-paper p-3 text-sm leading-7">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1.5 size-4 shrink-0 accent-[var(--gold)]"
                />
                <span>
                  أوافق على التواصل معي على هذا الرقم إن كنت الفائز، وأعلم أن لي محاولة واحدة فقط
                  وأن الفائز يختاره مشرف المسابقة.
                </span>
              </label>
              {touched && !consent && (
                <p role="alert" className="mt-1 text-xs font-bold text-wrong">
                  يلزم الموافقة للمشاركة.
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-md bg-wrong-soft px-3 py-2 text-sm font-bold text-wrong"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={busy}
                className="mt-5 h-14 w-full rounded-lg bg-ink font-body text-base font-bold text-paper transition hover:bg-ink/90"
              >
                {busy ? "جارٍ التحقق من الرقم…" : "ابدأ اللعبة"}
                {busy ? (
                  <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                ) : (
                  <ArrowLeft className="size-4" />
                )}
              </Button>

              <ul className="mt-5 grid gap-2 border-t border-ink/10 pt-4 text-xs leading-6 text-ink-soft sm:grid-cols-2 sm:gap-3">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-gold" /> رقمك لا يُنشر ولا يُشارك
                </li>
                <li className="flex items-center gap-2">
                  <Scale className="size-4 shrink-0 text-gold" /> فائز واحد بـ{" "}
                  {arabicNumber(GAME_PRIZE.amountPerWinner)} ريال
                </li>
              </ul>
            </div>
          </form>
        ) : playing ? (
          <>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-paper-deep px-4 py-3 text-sm sm:mt-6">
              <p className="min-w-0 break-words">
                اللاعب: <strong className="font-bold">{saved.name}</strong>
              </p>
              <span className="flex items-center gap-3">
                <span dir="ltr" className="text-xs text-ink-soft">
                  {formatPhone(saved.phone)}
                </span>
                <button
                  type="button"
                  onClick={editDetails}
                  disabled={busy}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-gold underline-offset-4 hover:underline"
                >
                  <Pencil className="size-3.5" /> تعديل البيانات
                </button>
              </span>
            </div>
            <div className="mt-5 grid items-start gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
              <section
                ref={questionRef}
                tabIndex={-1}
                aria-label="القضية"
                className="game-card scroll-mt-24 p-5 outline-none sm:p-7"
              >
                <p className="mb-2 flex items-center gap-2 text-xs font-bold text-gold">
                  <span className="h-px w-6 bg-gold" /> ملف القضية
                </p>
                <h2 className="arabic-heading font-display text-xl font-bold sm:text-3xl">
                  فكرة واحدة.
                  <br className="hidden sm:block" /> وعنوان محلّ نزاع.
                </h2>
                <div className="mt-3 space-y-3 text-base leading-8 sm:mt-4 sm:space-y-4">
                  <p>
                    نجح كتاب «همس الآيات» في المعرض ونفدت طبعته. وبعد عام صدر لكاتب آخر كتاب يحمل
                    العنوان نفسه، وفكرته هي الفكرة نفسها: وقفات قصيرة مع آيات القرآن. لكنه اختار
                    آيات أخرى، وكتب كل سطر بقلمه، فلم ينقل من الكتاب الأول جملة واحدة.
                  </p>
                  <blockquote className="rounded-md border-r-4 border-prize bg-paper-deep px-4 py-3 font-bold leading-8">
                    رفع المؤلف الأول دعواه وقال: «سرق مني شيئين: فكرة كتابي، وعنوانه».
                  </blockquote>
                  <p className="text-ink-soft">
                    المؤلف الأول لم يسجّل العنوان لدى أي جهة، والثاني اعترف في مقدمته بأنه استلهم
                    الفكرة من كتاب سبقه، وكتابه باع أضعاف ما باعه الأول، واستعمل العنوان دون إذن
                    المؤلف الأول.
                  </p>
                </div>
              </section>

              <div className="min-w-0 lg:sticky lg:top-24">
                <section aria-label="السؤال" className="pb-4">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-ink font-display text-lg font-bold text-paper">
                      ؟
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-ink-soft">القضية</p>
                      <p className="arabic-heading font-display text-xl font-bold sm:text-2xl">
                        فبماذا يُحكم للمؤلف الأول؟
                      </p>
                    </div>
                  </div>
                </section>

                <section aria-label="الاختيارات" className="mt-2">
                  <p className="mb-2.5 px-1 text-[11px] text-ink-soft">اختر إجابة واحدة</p>
                  <div className="grid gap-2.5 sm:gap-3" role="radiogroup">
                    {OPTIONS.map((o) => {
                      const isSelected = o.key === selected;
                      return (
                        <button
                          key={o.key}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={busy}
                          onClick={() => {
                            setSelected(o.key);
                            setReviewing(false);
                            setError(null);
                          }}
                          className={`option-card ${isSelected ? "option-card-on" : ""}`}
                        >
                          <span
                            className={`grid size-9 shrink-0 place-items-center rounded-md font-display text-base font-bold transition-colors sm:size-10 sm:text-lg ${
                              isSelected ? "bg-ink text-paper" : "bg-paper-deep text-ink"
                            }`}
                          >
                            {o.key}
                          </span>
                          <span className="min-w-0 flex-1 text-[15px] leading-7 sm:text-lg sm:leading-8">
                            {o.text}
                          </span>
                          <CircleCheck
                            aria-hidden="true"
                            className={`size-5 shrink-0 text-gold transition-opacity ${isSelected ? "opacity-100" : "opacity-0"}`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </section>

                <div className="mt-5 rounded-lg border border-ink/10 bg-card p-4">
                  {error && (
                    <p role="alert" className="mb-3 text-center text-sm font-bold text-wrong">
                      {error}
                    </p>
                  )}
                  {!reviewing ? (
                    <>
                      <p
                        aria-live="polite"
                        className="mb-3 min-h-7 text-center text-sm text-ink-soft"
                      >
                        {selected ? (
                          <>
                            إجابتك المختارة: <strong className="text-ink">({selected})</strong>
                          </>
                        ) : (
                          "لم تُحدّد إجابتك بعد"
                        )}
                      </p>
                      <Button
                        onClick={() => setReviewing(true)}
                        disabled={!canConfirmAnswer(selected, saved.picked, busy)}
                        className="h-13 w-full rounded-lg bg-ink text-base font-bold text-paper hover:bg-ink/90"
                      >
                        مراجعة قبل الإرسال <ArrowLeft />
                      </Button>
                    </>
                  ) : (
                    <div className="animate-rise" role="group" aria-label="مراجعة المشاركة">
                      <p className="text-center font-display text-base font-bold">
                        راجع مشاركتك قبل إرسالها
                      </p>
                      <dl className="mt-3 grid gap-2 text-sm">
                        {[
                          ["الاسم", saved.name],
                          ["رقم التواصل", formatPhone(saved.phone)],
                          [
                            "الإجابة",
                            `(${selected}) ${OPTIONS.find((o) => o.key === selected)?.text ?? ""}`,
                          ],
                        ].map(([k, v]) => (
                          <div
                            key={k}
                            className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2 rounded-md bg-paper-deep px-3 py-2"
                          >
                            <dt className="text-ink-soft">{k}</dt>
                            <dd className="break-words font-bold">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setReviewing(false)}
                          disabled={busy}
                          className="h-13 rounded-lg border-ink/20 bg-card px-4 font-bold text-ink"
                        >
                          <ArrowRight /> رجوع
                        </Button>
                        <Button
                          onClick={() => void confirm()}
                          disabled={!canConfirmAnswer(selected, saved.picked, busy)}
                          className="h-13 rounded-lg bg-ink text-base font-bold text-paper hover:bg-ink/90"
                        >
                          {busy ? (
                            <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                          ) : (
                            <LockKeyhole />
                          )}
                          {busy ? "جارٍ الإرسال…" : "تأكيد الإرسال"}
                        </Button>
                      </div>
                    </div>
                  )}
                  <p className="mt-2 text-center text-xs leading-6 text-ink-soft">
                    لا يمكن تغيير الإجابة ولا إعادة المحاولة بعد الإرسال.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <section
            ref={resultRef}
            tabIndex={-1}
            aria-label="حالة المشاركة"
            aria-live="polite"
            className="animate-rise game-card mx-auto mt-8 max-w-2xl scroll-mt-24 overflow-hidden text-center outline-none"
          >
            <div className="seal-band px-5 pb-6 pt-8">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-paper text-gold shadow-sm">
                {saved.status === "sent" ? (
                  <MailCheck className="size-8" strokeWidth={1.5} />
                ) : (
                  <LockKeyhole className="size-8" strokeWidth={1.5} />
                )}
              </span>
              <h2 className="arabic-heading mt-3 font-display text-2xl font-bold sm:text-3xl">
                {saved.status === "sent"
                  ? `شكرًا يا ${saved.name}، وصلت إجابتك`
                  : "سبقت مشاركتك بهذا الرقم"}
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm leading-7 text-ink-soft">
                {saved.status === "sent"
                  ? "سُجّلت مشاركتك، ولا يمكن تعديلها أو إعادة المحاولة."
                  : "لكل رقم جوال محاولة واحدة فقط، ومحاولتك الأولى هي المعتمدة."}
              </p>
            </div>

            {saved.status === "sent" && saved.ref && (
              <div className="border-t border-ink/10 px-4 py-4">
                <p className="text-[11px] font-bold text-ink-soft">رقم مشاركتك</p>
                <p dir="ltr" className="mt-1 font-display text-2xl font-bold tracking-wider">
                  {saved.ref}
                </p>
                <p className="text-xs text-ink-soft">احتفظ به؛ قد نطلبه للتحقق إن فزت.</p>
              </div>
            )}
            <dl className="grid grid-cols-2 border-y border-ink/10 text-sm">
              <div className="border-l border-ink/10 px-4 py-4">
                <dt className="text-[11px] font-bold text-ink-soft">الاسم</dt>
                <dd className="mt-1 break-words font-bold">{saved.name}</dd>
              </div>
              <div className="px-4 py-4">
                <dt className="text-[11px] font-bold text-ink-soft">رقم التواصل</dt>
                <dd dir="ltr" className="mt-1 font-bold">
                  {maskPhone(saved.phone)}
                </dd>
              </div>
            </dl>

            <div className="px-5 py-5 text-sm leading-7 text-ink-soft sm:px-8">
              <p>
                النتيجة لا تُعلن داخل اللعبة. عند انتهاء المسابقة ({formatGameEnd()}) يُختار{" "}
                <strong className="text-ink">فائز واحد</strong> بجائزة{" "}
                <strong className="text-ink">
                  {arabicNumber(GAME_PRIZE.amountPerWinner)} ريال
                </strong>
                ، ونتواصل معه على رقم جواله.
              </p>
            </div>
          </section>
        )}

        {winner && (
          <WinnerBanner winner={winner} mine={Boolean(saved?.ref && saved.ref === winner.ref)} />
        )}

        {(finished || closed) && <AuthorCard />}

        <div className="mt-10 border-t border-ink/10 pt-6">
          <GameShare />
        </div>
        <p className="mt-2 text-center">
          <Link
            to={user ? "/results" : "/auth"}
            className="text-[11px] text-ink-soft/70 underline underline-offset-4 hover:text-gold"
          >
            {user ? "صفحة النتائج" : "دخول المشرف"}
          </Link>
        </p>
      </div>
    </main>
  );
}

function Field({
  id,
  label,
  icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  error: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="text-right">
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft"
        >
          {icon}
        </span>
        {children}
      </div>
      <p
        id={`${id}-error`}
        role={error ? "alert" : undefined}
        className="mt-1 min-h-5 text-xs font-bold text-wrong"
      >
        {error ?? ""}
      </p>
    </div>
  );
}
