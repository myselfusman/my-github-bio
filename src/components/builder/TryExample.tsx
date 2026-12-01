"use client";
import { EXAMPLE_CONFIG } from "@/lib/config";
import { useProfile } from "@/store/profile";

/** Fills the builder with the maker's own profile so new visitors see what goes where. */
export function TryExample() {
  const set = useProfile((s) => s.set);
  return (
    <button
      type="button"
      className="btn !h-10 !px-3 text-sm whitespace-nowrap"
      onClick={() => {
        if (window.confirm("Fill the builder with an example profile? What you have now will be replaced.")) {
          set(EXAMPLE_CONFIG);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      <span aria-hidden="true" className="sm:hidden">Example</span>
      <span className="max-sm:sr-only">Try an example</span>
    </button>
  );
}
