import { ExternalLink } from "lucide-react";
import photo from "@/assets/author/khalid.webp";
import coverHams from "@/assets/author/cover-hams.jpg";
import coverQayd from "@/assets/author/cover-qayd.jpg";
import coverAnbob from "@/assets/author/cover-anbob.jpg";
import tiktok from "@/assets/author/tiktok.png";
import instagram from "@/assets/author/instagram.png";

const NOVELS = [
  { title: "همس الآيات", cover: coverHams },
  { title: "قيد التحقيق", cover: coverQayd },
  { title: "أرى من أنبوب", cover: coverAnbob },
];

const LINKS = [
  {
    label: "تيك توك",
    handle: "khalidalsubaie_",
    href: "https://www.tiktok.com/@khalidalsubaie_",
    icon: tiktok,
  },
  { label: "إنستغرام", handle: "x21so", href: "https://www.instagram.com/x21so/", icon: instagram },
  {
    label: "سناب شات",
    handle: "Kh_subaie1",
    href: "https://www.snapchat.com/add/Kh_subaie1",
    icon: null,
  },
];

/**
 * End-of-game card about the author, matching the back of the printed card:
 * photo, name, his novels' covers and links to follow him.
 */
export function AuthorCard() {
  return (
    <aside
      aria-label="عن الكاتب"
      className="animate-rise mx-auto mt-6 max-w-2xl overflow-hidden rounded-2xl bg-[#14322b] px-5 pb-7 pt-6 text-center text-[#fbf7ec] shadow-lg sm:px-8"
    >
      <img
        src={photo}
        alt="صورة الكاتب خالد السبيعي"
        width={200}
        height={200}
        loading="lazy"
        className="mx-auto block size-44 sm:size-52"
      />
      <h2 className="arabic-heading relative -mt-5 font-display text-3xl font-bold sm:text-4xl">
        خالد السبيعي
      </h2>
      <p className="mt-1 text-sm font-medium text-[#e3c983] sm:text-base">محامٍ وكاتب روائي</p>

      <ul className="mt-6 flex items-end justify-center gap-4 sm:gap-6" aria-label="روايات الكاتب">
        {NOVELS.map((n) => (
          <li key={n.title} className="w-20 sm:w-24">
            <img
              src={n.cover}
              alt={`غلاف رواية ${n.title}`}
              loading="lazy"
              className="block aspect-[2/3] w-full rounded-sm object-cover shadow-[0_6px_16px_rgba(0,0,0,.45)]"
            />
            <p className="mt-2 text-xs font-bold leading-5 text-[#fbf7ec]/85">{n.title}</p>
          </li>
        ))}
      </ul>

      <p className="mt-7 text-sm font-bold text-[#e3c983]">تابعني على</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${l.label}: @${l.handle}`}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#e3c983]/40 px-4 text-sm font-bold text-[#fbf7ec] transition hover:border-[#e3c983] hover:bg-white/5"
          >
            {l.icon ? (
              <img src={l.icon} alt="" aria-hidden="true" className="size-[18px]" />
            ) : (
              <span className="text-xs font-bold text-[#e3c983]">سناب</span>
            )}
            <span dir="ltr" className="font-medium">
              @{l.handle}
            </span>
            <ExternalLink className="size-3.5 opacity-60" />
          </a>
        ))}
      </div>
    </aside>
  );
}
