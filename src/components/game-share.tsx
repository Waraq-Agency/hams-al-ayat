import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function GameShare() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "احكم في القضية واربح ٥٠٠ ريال",
          text: "لقرّائي الأعزاء.. هل أنتم مستعدون للتحدي؟ احكم في القضية واربح ٥٠٠ ريال.",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("copied");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setStatus("failed");
    }
  };

  return (
    <div className="text-center">
      <Button
        variant="outline"
        onClick={() => void share()}
        className="h-11 border-ink/20 bg-card text-ink hover:bg-gold-soft"
      >
        {status === "copied" ? <Check /> : <Share2 />}
        {status === "copied" ? "تم نسخ رابط اللعبة" : "شارك اللعبة"}
      </Button>
      <p role="status" className="mt-2 min-h-5 text-xs text-ink-soft">
        {status === "failed" ? "تعذّرت المشاركة؛ يمكنك نسخ الرابط من شريط العنوان." : ""}
      </p>
    </div>
  );
}
