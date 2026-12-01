"use client";
import { useProfile } from "@/store/profile";

/** Clears the whole profile after asking first. */
export function StartOver() {
  const reset = useProfile((s) => s.reset);
  return (
    <button
      type="button"
      className="btn !h-10 !px-3 text-sm whitespace-nowrap"
      onClick={() => {
        if (window.confirm("Start over? Everything you have filled in will be cleared.")) {
          reset();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      Start over
    </button>
  );
}
