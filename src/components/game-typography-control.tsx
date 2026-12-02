import { useEffect, useRef, useState } from "react";
import { Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_TYPOGRAPHY,
  FONT_OPTIONS,
  SIZE_STEPS,
  applyTypography,
  readTypography,
  sizeStep,
  writeTypography,
  type Typography,
} from "@/lib/game-typography";

export function GameTypographyControl() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<Typography>(DEFAULT_TYPOGRAPHY);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const saved = readTypography((key) => localStorage.getItem(key));
    setValue(saved);
    applyTypography(saved);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const update = (next: Typography) => {
    setValue(next);
    applyTypography(next);
    writeTypography(next, (key, raw) => localStorage.setItem(key, raw));
  };

  const step = sizeStep(value.sizeIndex);

  return (
    <div ref={wrap} className="relative shrink-0">
      <Button
        ref={trigger}
        type="button"
        variant="outline"
        size="sm"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`تغيير الخط وحجم النص، الحجم الحالي ${step.label}`}
        onClick={() => setOpen((current) => !current)}
        className="h-8 gap-1 rounded-md border-ink/20 bg-card px-2 text-[11px] font-bold text-ink hover:bg-gold-soft/50"
      >
        <Type className="size-3.5" />
        <span className="hidden sm:inline">{step.label}</span>
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label="إعدادات الخط وحجم النص"
          className="absolute end-0 top-[calc(100%+8px)] z-20 w-56 max-w-[calc(100vw-2rem)] rounded-md border border-ink/15 bg-card p-3 shadow-xl"
        >
          <p className="text-[11px] font-bold text-ink-soft">الخط</p>
          <div className="mt-1.5 grid gap-1.5">
            {FONT_OPTIONS.map((option) => {
              const on = option.id === value.font;
              return (
                <Button
                  key={option.id}
                  type="button"
                  variant="outline"
                  aria-pressed={on}
                  onClick={() => update({ ...value, font: option.id })}
                  style={{ fontFamily: option.body }}
                  className={`h-auto w-full justify-between gap-2 rounded-md border p-2.5 text-right ${
                    on
                      ? "border-gold bg-gold-soft ring-1 ring-gold"
                      : "border-ink/15 bg-paper hover:bg-gold-soft/40"
                  }`}
                >
                  <span className="text-base leading-7 text-ink">كتابان واسم واحد</span>
                  <span className="text-[11px] text-ink-soft">{option.label}</span>
                </Button>
              );
            })}
          </div>

          <p className="mt-3 text-[11px] font-bold text-ink-soft">حجم النص</p>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            {SIZE_STEPS.map((size, index) => {
              const on = index === value.sizeIndex;
              return (
                <Button
                  key={size.label}
                  type="button"
                  variant="outline"
                  aria-pressed={on}
                  onClick={() => update({ ...value, sizeIndex: index })}
                  className={`h-8 rounded-md px-2 text-[11px] font-bold ${
                    on
                      ? "border-gold bg-gold-soft ring-1 ring-gold"
                      : "border-ink/15 bg-paper hover:bg-gold-soft/40"
                  }`}
                >
                  {size.label}
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
