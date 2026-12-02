import { BookOpen, ExternalLink, Music2 } from "lucide-react";

const AUTHOR = {
  name: "خالد السبيعي",
  novels: ["همس الآيات", "قيد التحقيق"],
  tiktok: "khalidalsubaie_",
};

/** End-of-game card introducing the author and his novels, with a link to follow him. */
export function AuthorCard() {
  return (
    <aside
      aria-label="عن الكاتب"
      className="animate-rise game-card mx-auto mt-6 max-w-2xl px-5 py-6 text-center sm:px-8"
    >
      <p className="text-[11px] font-bold text-gold">تعرّف على الكاتب</p>
      <h2 className="arabic-heading mt-1 font-display text-xl font-bold sm:text-2xl">
        الكاتب {AUTHOR.name}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">كاتب روايتي</p>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {AUTHOR.novels.map((title) => (
          <li
            key={title}
            className="inline-flex items-center gap-1.5 rounded-full bg-paper-deep px-3 py-1.5 text-sm font-bold"
          >
            <BookOpen className="size-4 shrink-0 text-gold" />«{title}»
          </li>
        ))}
      </ul>
      <a
        href={`https://www.tiktok.com/@${AUTHOR.tiktok}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-5 text-sm font-bold text-paper transition hover:bg-ink/90"
      >
        <Music2 className="size-4" />
        تابعه على تيك توك
        <span dir="ltr" className="font-normal opacity-80">
          @{AUTHOR.tiktok}
        </span>
        <ExternalLink className="size-3.5 opacity-70" />
      </a>
    </aside>
  );
}
