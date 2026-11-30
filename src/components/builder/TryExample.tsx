"use client";
import { EXAMPLE_CONFIG } from "@/lib/config";
import { useProfile } from "@/store/profile";

/** Fills the builder with a fictional example so new visitors see what goes where. */
export function TryExample() {
  const set = useProfile((s) => s.set);
  return (
    <button
      type="button"
      className="btn !h-10 text-sm"
      onClick={() => {
        if (window.confirm("Fill the builder with an example profile? What you have now will be replaced.")) {
          set(EXAMPLE_CONFIG);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      Try an example
    </button>
  );
}
