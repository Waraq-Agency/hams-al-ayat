import { PartyPopper } from "lucide-react";
import type { Announcement } from "@/lib/announcement";

/** The winner the admin published; congratulates the winner on their own device. */
export function WinnerBanner({ winner, mine }: { winner: Announcement; mine: boolean }) {
  return (
    <section
      aria-live="polite"
      aria-label="إعلان الفائز"
      className="animate-rise mx-auto mt-6 max-w-2xl rounded-2xl border-2 border-prize bg-prize/15 px-5 py-6 text-center"
    >
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-prize text-prize-foreground">
        <PartyPopper className="size-6" />
      </span>
      {mine ? (
        <>
          <h2 className="arabic-heading mt-2 font-display text-2xl font-bold sm:text-3xl">
            مبروك! أنت الفائز
          </h2>
          <p className="mt-1 text-sm leading-7 text-ink-soft">
            سنتواصل معك على رقم جوالك لتسليم الجائزة.
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 text-xs font-bold text-ink-soft">تم السحب</p>
          <h2 className="arabic-heading font-display text-2xl font-bold sm:text-3xl">
            الفائز: {winner.name}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            رقم المشاركة{" "}
            <span dir="ltr" className="font-bold text-ink">
              {winner.ref}
            </span>
          </p>
        </>
      )}
    </section>
  );
}
