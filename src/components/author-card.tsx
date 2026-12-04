import { AtSign, BookOpen, Camera, ExternalLink, Music2 } from "lucide-react";

const AUTHOR = {
  name: "خالد السبيعي",
  novels: ["همس الآيات", "قيد التحقيق", "أرى من أنبوب"],
  links: [
    {
      label: "تيك توك",
      handle: "khalidalsubaie_",
      href: "https://www.tiktok.com/@khalidalsubaie_",
      Icon: Music2,
    },
    { label: "إنستغرام", handle: "x21so", href: "https://www.instagram.com/x21so/", Icon: Camera },
    { label: "إكس", handle: "khalidsu0", href: "https://x.com/khalidsu0", Icon: AtSign },
  ],
};

/** End-of-game card introducing the author and his novels, with links to follow him. */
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
      <p className="mt-1 text-sm text-ink-soft">محامٍ وكاتب روائي، من رواياته</p>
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
      <p className="mt-5 text-sm font-bold">تابعه على</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {AUTHOR.links.map(({ label, handle, href, Icon }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-bold text-paper transition hover:bg-ink/90"
          >
            <Icon className="size-4" />
            {label}
            <span dir="ltr" className="font-normal opacity-80">
              @{handle}
            </span>
            <ExternalLink className="size-3.5 opacity-70" />
          </a>
        ))}
      </div>
    </aside>
  );
}
