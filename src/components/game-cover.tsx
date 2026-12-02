import { BookOpen, Scale, Trophy } from "lucide-react";
import landscape from "@/assets/hams-night-landscape.png";
import { GAME_PRIZE, arabicNumber } from "@/lib/game-prize";

export function GameCover({ playing }: { playing: boolean }) {
  return (
    <header className="game-cover relative isolate text-cover-foreground">
      <img
        src={landscape}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 -z-20 size-full object-cover object-left"
        fetchPriority="high"
      />
      <div className="cover-shade absolute inset-0 -z-10" />
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3 sm:flex sm:justify-between sm:px-8 sm:py-5">
        <span className="flex min-w-0 items-center gap-2 text-xs font-bold sm:text-sm">
          <span className="grid size-8 shrink-0 place-items-center border border-cover-accent/40 sm:size-9">
            <BookOpen className="size-4 text-cover-accent" />
          </span>{" "}
          كتابان واسم واحد
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-cover-foreground/75 sm:text-[11px]">
          <Scale className="size-3.5 shrink-0 sm:size-4" /> تحدّي الملكية الفكرية
        </span>
      </div>
      <div
        className={`mx-auto max-w-4xl px-4 text-center sm:px-5 ${playing ? "pb-4 pt-1 sm:pb-7 sm:pt-2" : "pb-6 pt-2 sm:pb-14 sm:pt-6"}`}
      >
        <h1
          className={`arabic-heading text-balance font-display font-bold ${playing ? "text-xl sm:text-3xl" : "text-3xl sm:text-6xl"}`}
        >
          احكم في القضية واربح ٥٠٠ ريال
        </h1>
        <p
          className={`mx-auto mt-1 max-w-md font-bold text-cover-accent ${playing ? "text-sm sm:text-base" : "text-base sm:text-xl"}`}
        >
          كتابان واسم واحد
        </p>
      </div>
      <div
        className="border-y border-cover-accent/35 bg-prize text-prize-foreground"
        aria-label="الجائزة المالية"
      >
        <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:flex sm:justify-center sm:gap-8 sm:px-5 sm:py-5">
          <Trophy className="hidden size-12 shrink-0 sm:block" strokeWidth={1.25} />
          <div className="min-w-0 border-l border-prize-foreground/20 pl-3 sm:pl-8">
            <p className="text-[11px] font-bold sm:text-sm">الجائزة المالية</p>
            <p className="mt-1 text-sm font-bold">لفائز واحد فقط</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <strong className="text-4xl font-extrabold sm:text-6xl">
              {arabicNumber(GAME_PRIZE.amountPerWinner)}
            </strong>
            <span className="text-xs font-bold leading-6 sm:text-sm">
              ريال
              <br />
              <span className="font-normal">للفائز</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
